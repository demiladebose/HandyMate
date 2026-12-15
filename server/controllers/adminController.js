const User = require("../models/User");
const ProviderProfile = require("../models/ProviderProfile");
const ServiceListing = require("../models/ServiceListing");
const Booking = require("../models/Booking");
const Review = require("../models/Review");
const Category = require("../models/Category");
const { createNotification } = require("../services/notificationService");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [
      users,
      seekers,
      providers,
      services,
      bookings,
      pendingBookings,
      completedBookings,
      reviews,
      pendingVerifications,
      value,
      openDisputes,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "seeker" }),
      User.countDocuments({ role: "provider" }),
      ServiceListing.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "completed" }),
      Review.countDocuments(),
      ProviderProfile.countDocuments({ verificationStatus: "pending" }),
      Booking.aggregate([
        { $match: { status: "completed" } },
        {
          $group: {
            _id: null,
            total: { $sum: "$agreedPrice" },
          },
        },
      ]),
      Booking.countDocuments({
        status: "disputed",
        "dispute.status": "open",
      }),
    ]);

    return res.status(200).json({
      users,
      seekers,
      providers,
      services,
      bookings,
      pendingBookings,
      completedBookings,
      reviews,
      pendingVerifications,
      openDisputes,
      completedValue: value[0]?.total || 0,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET /api/admin/users?q=&role=
const getUsers = async (req, res) => {
  try {
    const filter = {};

    if (req.query.role) {
      filter.role = req.query.role;
    }

    if (req.query.q) {
      const rx = new RegExp(escapeRegex(req.query.q.trim()), "i");
      filter.$or = [{ fullName: rx }, { email: rx }];
    }

    const users = await User.find(filter).sort("-createdAt").limit(100);

    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// PUT /api/admin/users/:id/status
const setUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    const target = await User.findById(req.params.id);

    if (!target) {
      return res.status(404).json({ message: "User not found" });
    }

    if (target.role === "admin") {
      return res.status(400).json({
        message: "Admin accounts cannot be suspended",
      });
    }

    target.isActive = isActive;
    await target.save();

    return res.status(200).json({ user: target });
  } catch (error) {
    return res.status(400).json({ message: "Invalid user id" });
  }
};

// GET /api/admin/providers?status=
const getProviders = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.verificationStatus = req.query.status;
    }

    const providers = await ProviderProfile.find(filter)
      .populate("user", "fullName email phone location isActive")
      .sort("-createdAt")
      .limit(100);

    return res.status(200).json({ providers });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// PUT /api/admin/providers/:id/verification
const setVerification = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["unverified", "pending", "verified", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid verification status",
      });
    }

    const profile = await ProviderProfile.findByIdAndUpdate(
      req.params.id,
      { verificationStatus: status },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    if (status === "verified" || status === "rejected") {
      await createNotification({
        user: profile.user,
        title:
          status === "verified" ? "You are verified" : "Verification rejected",
        message:
          status === "verified"
            ? "Your provider profile now shows a verified badge."
            : "Your verification request was rejected.",
        type: "system",
      });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid provider id",
    });
  }
};

// GET /api/admin/bookings?status=
const getBookings = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate("service", "title")
      .populate("customer", "fullName")
      .populate("provider", "fullName")
      .sort("-createdAt")
      .limit(100);

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET /api/admin/disputes?status=open|resolved|dismissed|all
const getDisputes = async (req, res) => {
  try {
    const filter = {};

    const status = req.query.status || "open";

    if (status !== "all") {
      if (!["open", "resolved", "dismissed"].includes(status)) {
        return res.status(400).json({
          message: "Invalid dispute status",
        });
      }

      filter["dispute.status"] = status;
    }

    const disputes = await Booking.find(filter)
      .populate("service", "title price pricingType")
      .populate("customer", "fullName email")
      .populate("provider", "fullName email")
      .populate("dispute.raisedBy", "fullName email")
      .populate("dispute.resolvedBy", "fullName email")
      .sort({ "dispute.raisedAt": -1 })
      .limit(100);

    return res.status(200).json({ disputes });
  } catch (error) {
    return res.status(500).json({
      message: "Could not retrieve disputes",
      error: error.message,
    });
  }
};

// PUT /api/admin/disputes/:id/resolve
// Body: { resolution: "completed" | "cancelled", notes: "..." }
const resolveDispute = async (req, res) => {
  try {
    const { resolution, notes = "" } = req.body;

    if (!["completed", "cancelled"].includes(resolution)) {
      return res.status(400).json({
        message: "Choose completed or cancelled as the resolution",
      });
    }

    if (typeof notes !== "string" || notes.trim().length > 2000) {
      return res.status(400).json({
        message: "Resolution notes cannot exceed 2000 characters",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (booking.status !== "disputed" || booking.dispute?.status !== "open") {
      return res.status(400).json({
        message: "This booking does not have an open dispute",
      });
    }

    booking.status = resolution;
    booking.dispute.status = "resolved";
    booking.dispute.resolution = resolution;
    booking.dispute.resolutionNotes = notes.trim();
    booking.dispute.resolvedBy = req.user._id;
    booking.dispute.resolvedAt = new Date();

    if (resolution === "completed") {
      booking.completedAt = booking.completedAt || new Date();
    }

    if (resolution === "cancelled") {
      booking.cancelledAt = new Date();
      booking.cancellationReason =
        notes.trim() || "Cancelled following dispute resolution";
    }

    booking.statusHistory.push({
      status: resolution,
      by: req.user._id,
    });

    await booking.save();

    await Promise.all([
      createNotification({
        user: booking.customer,
        title: "Dispute resolved",
        message: `An admin resolved your booking dispute. Final booking status: ${resolution}.`,
        relatedBooking: booking._id,
      }),
      createNotification({
        user: booking.provider,
        title: "Dispute resolved",
        message: `An admin resolved the booking dispute. Final booking status: ${resolution}.`,
        relatedBooking: booking._id,
      }),
    ]);

    return res.status(200).json({
      message: "Dispute resolved successfully",
      booking,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Could not resolve dispute",
      error: error.message,
    });
  }
};

// PUT /api/admin/disputes/:id/dismiss
// Body: { notes: "..." }
const dismissDispute = async (req, res) => {
  try {
    const { notes = "" } = req.body;

    if (typeof notes !== "string" || notes.trim().length > 2000) {
      return res.status(400).json({
        message: "Dismissal notes cannot exceed 2000 characters",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (booking.status !== "disputed" || booking.dispute?.status !== "open") {
      return res.status(400).json({
        message: "This booking does not have an open dispute",
      });
    }

    const previousStatus = booking.dispute.previousStatus;

    if (!["in_progress", "completed"].includes(previousStatus)) {
      return res.status(400).json({
        message: "The original booking status could not be restored",
      });
    }

    booking.status = previousStatus;
    booking.dispute.status = "dismissed";
    booking.dispute.resolutionNotes = notes.trim();
    booking.dispute.resolvedBy = req.user._id;
    booking.dispute.resolvedAt = new Date();

    booking.statusHistory.push({
      status: previousStatus,
      by: req.user._id,
    });

    await booking.save();

    await Promise.all([
      createNotification({
        user: booking.customer,
        title: "Dispute dismissed",
        message: "An admin dismissed the dispute raised on this booking.",
        relatedBooking: booking._id,
      }),
      createNotification({
        user: booking.provider,
        title: "Dispute dismissed",
        message: "An admin dismissed the dispute raised on this booking.",
        relatedBooking: booking._id,
      }),
    ]);

    return res.status(200).json({
      message: "Dispute dismissed successfully",
      booking,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Could not dismiss dispute",
      error: error.message,
    });
  }
};

// GET /api/admin/categories
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort("name");
    return res.status(200).json({ categories });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboard,
  getUsers,
  setUserStatus,
  getProviders,
  setVerification,
  getBookings,
  getDisputes,
  resolveDispute,
  dismissDispute,
  getAllCategories,
};
