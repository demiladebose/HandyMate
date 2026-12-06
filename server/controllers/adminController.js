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
        { $group: { _id: null, total: { $sum: "$agreedPrice" } } },
      ]),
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
      completedValue: value[0]?.total || 0,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/admin/users?q=&role=
const getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(req.query.q.trim()), "i");
      filter.$or = [{ fullName: rx }, { email: rx }];
    }
    const users = await User.find(filter).sort("-createdAt").limit(100);
    return res.status(200).json({ users });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// PUT /api/admin/users/:id/status
const setUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res
        .status(400)
        .json({ message: "isActive must be true or false" });
    }
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: "User not found" });
    if (target.role === "admin") {
      return res
        .status(400)
        .json({ message: "Admin accounts cannot be suspended" });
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
    if (req.query.status) filter.verificationStatus = req.query.status;
    const providers = await ProviderProfile.find(filter)
      .populate("user", "fullName email phone location isActive")
      .sort("-createdAt")
      .limit(100);
    return res.status(200).json({ providers });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// PUT /api/admin/providers/:id/verification
const setVerification = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["unverified", "pending", "verified", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid verification status" });
    }
    const profile = await ProviderProfile.findByIdAndUpdate(
      req.params.id,
      { verificationStatus: status },
      { new: true }
    );
    if (!profile)
      return res.status(404).json({ message: "Provider not found" });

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
    return res.status(400).json({ message: "Invalid provider id" });
  }
};

// GET /api/admin/bookings?status=
const getBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const bookings = await Booking.find(filter)
      .populate("service", "title")
      .populate("customer", "fullName")
      .populate("provider", "fullName")
      .sort("-createdAt")
      .limit(100);
    return res.status(200).json({ bookings });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/admin/categories  (includes inactive ones)
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort("name");
    return res.status(200).json({ categories });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getDashboard,
  getUsers,
  setUserStatus,
  getProviders,
  setVerification,
  getBookings,
  getAllCategories,
};
