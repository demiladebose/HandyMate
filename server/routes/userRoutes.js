const express = require("express");
const { updateProfileImage } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { upload, handleUpload } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.put(
  "/me/profile-image",
  protect,
  handleUpload(upload.single("image")),
  updateProfileImage
);

module.exports = router;
