const Booking = require("../models/Booking");
const ServiceListing = require("../models/ServiceListing");
const ProviderProfile = require("../models/ProviderProfile");
const { applyAction, getRole } = require("../services/bookingService");

const populateBooking = (query) =>
  query
    .populate("service", "title price pricingType")
    .populate("customer", "fullName")
    .populate("provider", "fullName");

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
      return res
        .status(400)
        .json({ message: "You cannot book your own service" });
    }

    const profile = await ProviderProfile.findOne({ user: service.provider });
    if (profile && !profile.isAvailable) {
      return res
        .status(400)
        .json({ message: "This provider is not available right now" });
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
      agreedPrice: service.price, // taken from the listing, never from the client
      statusHistory: [{ status: "pending", by: req.user._id }],
    });

    return res.status(201).json({ message: "Booking request sent", booking });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Could not create booking", error: error.message });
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
        : { $or: [{ customer: req.user._id }, { provider: req.user._id }] };

    if (req.query.status) filter.status = req.query.status;

    const bookings = await populateBooking(
      Booking.find(filter).sort("-createdAt")
    );
    return res.status(200).json({ bookings });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/bookings/:id  (participants only)
const getBooking = async (req, res) => {
  try {
    const booking = await populateBooking(Booking.findById(req.params.id));
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const isParticipant =
      booking.customer._id.toString() === req.user._id.toString() ||
      booking.provider._id.toString() === req.user._id.toString();
    if (!isParticipant)
      return res.status(404).json({ message: "Booking not found" });

    return res.status(200).json({
      booking,
      myRole: getRole(
        { customer: booking.customer._id, provider: booking.provider._id },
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
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const result = applyAction(booking, req.params.action, req.user, req.body);
    if (result.error) {
      return res.status(result.status).json({ message: result.error });
    }

    await booking.save();
    return res
      .status(200)
      .json({ message: `Booking ${booking.status}`, booking });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Update failed", error: error.message });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBooking,
  updateBookingStatus,
};
