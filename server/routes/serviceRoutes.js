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
const { upload, handleUpload } = require("../middleware/uploadMiddleware");

const router = express.Router();

const images = handleUpload(upload.array("images", 4));

router.get("/mine", protect, authorizeRoles("provider"), getMyServices);
router.post("/", protect, authorizeRoles("provider"), images, createService);

router.get("/", getServices);
router.get("/:id", getService);

router.put("/:id", protect, authorizeRoles("provider"), images, updateService);
router.put(
  "/:id/status",
  protect,
  authorizeRoles("provider"),
  toggleServiceStatus
);
router.delete("/:id", protect, authorizeRoles("provider"), deleteService);

module.exports = router;
