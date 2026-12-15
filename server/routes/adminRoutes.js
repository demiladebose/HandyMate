const express = require("express");

const {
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
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/dashboard", getDashboard);

router.get("/users", getUsers);
router.put("/users/:id/status", setUserStatus);

router.get("/providers", getProviders);
router.put("/providers/:id/verification", setVerification);

router.get("/bookings", getBookings);

router.get("/disputes", getDisputes);
router.put("/disputes/:id/resolve", resolveDispute);
router.put("/disputes/:id/dismiss", dismissDispute);

router.get("/categories", getAllCategories);

module.exports = router;
