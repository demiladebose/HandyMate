const Review = require("../models/Review");
const Booking = require("../models/Booking");
const ProviderProfile = require("../models/ProviderProfile");
const { createNotification } = require("../services/notificationService");

// Recalculate the provider's average from all their reviews
const refreshProviderRating = async (providerId) => {
  const stats = await Review.aggregate([
    { $match: { reviewedUser: providerId } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const avg = stats[0] ? Math.round(stats[0].avg * 10) / 10 : 0;
  const count = stats[0] ? stats[0].count : 0;
  await ProviderProfile.findOneAndUpdate(
    { user: providerId },
    { averageRating: avg, totalReviews: count }
  );
};

// POST /api/reviews
const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    const r = Number(rating);
    if (!bookingId || !Number.isInteger(r) || r < 1 || r > 5) {
      return res
        .status(400)
        .json({ message: "Booking and a rating from 1 to 5 are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking || booking.customer.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (booking.status !== "completed") {
      return res
        .status(400)
        .json({ message: "You can only review a completed booking" });
    }

    const existing = await Review.findOne({ booking: booking._id });
    if (existing) {
      return res
        .status(400)
        .json({ message: "You already reviewed this booking" });
    }

    const review = await Review.create({
      booking: booking._id,
      reviewer: req.user._id,
      reviewedUser: booking.provider,
      rating: r,
      comment: comment || "",
    });

    await refreshProviderRating(booking.provider);

    await createNotification({
      user: booking.provider,
      title: "New review",
      message: `${req.user.fullName} rated you ${r}/5`,
      type: "review",
      relatedBooking: booking._id,
    });

    return res.status(201).json({ message: "Review submitted", review });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Could not submit review", error: error.message });
  }
};

// GET /api/reviews/provider/:userId  (public, userId is the provider's USER id)
const getProviderReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewedUser: req.params.userId })
      .populate("reviewer", "fullName")
      .sort("-createdAt")
      .limit(50);
    return res.status(200).json({ reviews });
  } catch (error) {
    return res.status(400).json({ message: "Invalid provider id" });
  }
};

// GET /api/reviews/booking/:bookingId  (participants only)
const getBookingReview = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    const uid = req.user._id.toString();
    if (
      !booking ||
      (booking.customer.toString() !== uid &&
        booking.provider.toString() !== uid)
    ) {
      return res.status(404).json({ message: "Booking not found" });
    }
    const review = await Review.findOne({ booking: booking._id });
    return res.status(200).json({ review });
  } catch (error) {
    return res.status(400).json({ message: "Invalid booking id" });
  }
};

module.exports = { createReview, getProviderReviews, getBookingReview };
