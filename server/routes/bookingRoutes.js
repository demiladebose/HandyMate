const express = require("express");
const {
  createBooking,
  getMyBookings,
  getBooking,
  updateBookingStatus,
} = require("../controllers/bookingController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("seeker", "provider"));

router.post("/", createBooking);
router.get("/", getMyBookings);
router.get("/:id", getBooking);
router.put("/:id/:action", updateBookingStatus);

module.exports = router;
