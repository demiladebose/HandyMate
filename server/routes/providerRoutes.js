const express = require("express");
const {
  createProfile,
  getMyProfile,
  updateMyProfile,
  updateAvailability,
  getProviders,
  getProvider,
} = require("../controllers/providerController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/profile", protect, authorizeRoles("provider"), createProfile);
router.get("/me", protect, authorizeRoles("provider"), getMyProfile);
router.put("/me", protect, authorizeRoles("provider"), updateMyProfile);

router.put(
  "/me/availability",
  protect,
  authorizeRoles("provider"),
  updateAvailability
);

router.get("/", getProviders);
router.get("/:id", getProvider);

module.exports = router;
