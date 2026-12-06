const User = require("../models/User");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

// PUT /api/users/me/profile-image
const updateProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please choose an image" });
    }
    const result = await uploadToCloudinary(req.file.buffer, "profiles");
    await User.findByIdAndUpdate(req.user._id, {
      profileImage: result.secure_url,
    });
    return res
      .status(200)
      .json({
        message: "Profile picture updated",
        profileImage: result.secure_url,
      });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Upload failed", error: error.message });
  }
};

module.exports = { updateProfileImage };
