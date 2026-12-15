
const Booking = require("../models/Booking");
const ServiceListing = require("../models/ServiceListing");
const ProviderProfile = require("../models/ProviderProfile");
const { applyAction, getRole } = require("../services/bookingService");
const { createNotification } = require("../services/notificationService");

const populateBooking = (query) =>
  query
    .populate("service", "title price pricingType")
    .populate("customer", "fullName")
    .populate("provider", "fullName");

const NOTIFY = {
  accept: ["Booking accepted", "accepted your booking request"],
  decline: ["Booking declined", "declined your booking request"],
  "counter-offer": ["New counter-offer", "sent you a counter-offer"],
  "accept-offer": ["Offer accepted", "accepted your counter-offer"],
  start: ["Service started", "has started your service"],
  complete: ["Service completed", "marked your service as completed"],
  cancel: ["Booking cancelled", "cancelled the booking"],
  dispute: ["Booking disputed", "raised a dispute on the booking"],
};

// POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const {
      service: serviceId,
      description,
      location,
      scheduledDate,
      scheduledTime,
    } = req.body;

    if (
      !serviceId ||
      !description ||
      !scheduledDate ||
      !location?.address ||
      !location?.city
    ) {
      return res.status(400).json({
        message: "Service, description, date, address and city are required",
      });
    }

    const date = new Date(scheduledDate);

    if (Number.isNaN(date.getTime()) || date < new Date()) {
      return res.status(400).json({ message: "Choose a valid future date" });
    }

    const service = await ServiceListing.findById(serviceId);

    if (!service || !service.isActive) {
      return res.status(400).json({ message: "This service is not available" });
    }

    if (service.provider.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot book your own service",
      });
    }

    const profile = await ProviderProfile.findOne({
      user: service.provider,
    });

    if (profile && !profile.isAvailable) {
      return res.status(400).json({
        message: "This provider is not available right now",
      });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      provider: service.provider,
      service: service._id,
      description,
      location: {
        address: location.address,
        city: location.city,
        area: location.area || "",
      },
      scheduledDate: date,
      scheduledTime: scheduledTime || "",
      estimatedDuration: service.estimatedDuration,
      agreedPrice: service.price,
      statusHistory: [{ status: "pending", by: req.user._id }],
    });

    await createNotification({
      user: service.provider,
      title: "New booking request",
      message: `${req.user.fullName} requested "${service.title}"`,
      relatedBooking: booking._id,
    });

    return res.status(201).json({
      message: "Booking request sent",
      booking,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Could not create booking",
      error: error.message,
    });
  }
};

// GET /api/bookings?as=customer|provider
const getMyBookings = async (req, res) => {
  try {
    const filter =
      req.query.as === "provider"
        ? { provider: req.user._id }
        : req.query.as === "customer"
        ? { customer: req.user._id }
        : {
            $or: [
              { customer: req.user._id },
              { provider: req.user._id },
            ],
          };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const bookings = await populateBooking(
      Booking.find(filter).sort("-createdAt")
    );

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET /api/bookings/:id
const getBooking = async (req, res) => {
  try {
    const booking = await populateBooking(
      Booking.findById(req.params.id)
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const isParticipant =
      booking.customer._id.toString() === req.user._id.toString() ||
      booking.provider._id.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(404).json({ message: "Booking not found" });
    }

    return res.status(200).json({
      booking,
      myRole: getRole(
        {
          customer: booking.customer._id,
          provider: booking.provider._id,
        },
        req.user._id
      ),
    });
  } catch (error) {
    return res.status(400).json({ message: "Invalid booking id" });
  }
};

// PUT /api/bookings/:id/:action
const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const actionName = req.params.action;

    // Validate and save dispute information before changing the status.
    if (actionName === "dispute") {
      const reason = req.body.reason?.trim();
      const details = req.body.details?.trim() || "";

      if (!reason || reason.length < 5 || reason.length > 500) {
        return res.status(400).json({
          message: "Please provide a dispute reason between 5 and 500 characters",
        });
      }

      if (details.length > 2000) {
        return res.status(400).json({
          message: "Dispute details cannot exceed 2000 characters",
        });
      }

      if (booking.dispute?.status === "open") {
        return res.status(400).json({
          message: "This booking already has an open dispute",
        });
      }

      const previousStatus = booking.status;

      const result = applyAction(
        booking,
        actionName,
        req.user,
        req.body
      );

      if (result.error) {
        return res.status(result.status).json({
          message: result.error,
        });
      }

      booking.dispute = {
        reason,
        details,
        raisedBy: req.user._id,
        raisedAt: new Date(),
        previousStatus,
        status: "open",
        resolution: "",
        resolutionNotes: "",
      };
    } else {
      const result = applyAction(
        booking,
        actionName,
        req.user,
        req.body
      );

      if (result.error) {
        return res.status(result.status).json({
          message: result.error,
        });
      }
    }

    await booking.save();

    const note = NOTIFY[actionName];

    if (note) {
      const actedAsProvider =
        booking.provider.toString() === req.user._id.toString();

      await createNotification({
        user: actedAsProvider ? booking.customer : booking.provider,
        title: note[0],
        message: `${req.user.fullName} ${note[1]}`,
        relatedBooking: booking._id,
      });
    }

    return res.status(200).json({
      message:
        actionName === "dispute"
          ? "Dispute submitted successfully"
          : `Booking ${booking.status}`,
      booking,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Update failed",
      error: error.message,
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBooking,
  updateBookingStatus,
};
