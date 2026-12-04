const express = require("express");
const {
  createReview,
  getProviderReviews,
  getBookingReview,
} = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/provider/:userId", getProviderReviews);
router.get("/booking/:bookingId", protect, getBookingReview);
router.post("/", protect, createReview);

module.exports = router;
