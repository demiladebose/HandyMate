const express = require("express");
const {
  createService,
  getMyServices,
  getServices,
  getService,
  updateService,
  toggleServiceStatus,
  deleteService,
} = require("../controllers/serviceController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/mine", protect, authorizeRoles("provider"), getMyServices);
router.post("/", protect, authorizeRoles("provider"), createService);

router.get("/", getServices);
router.get("/:id", getService);

router.put("/:id", protect, authorizeRoles("provider"), updateService);
router.put(
  "/:id/status",
  protect,
  authorizeRoles("provider"),
  toggleServiceStatus
);
router.delete("/:id", protect, authorizeRoles("provider"), deleteService);

module.exports = router;
