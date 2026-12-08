const bcrypt = require("bcryptjs");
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
    return res.status(200).json({
      message: "Profile picture updated",
      profileImage: result.secure_url,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Upload failed", error: error.message });
  }
};

// PUT /api/users/me/password   body: { currentPassword, newPassword }
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current and new password are required" });
    }
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters" });
    }
    if (currentPassword === newPassword) {
      return res
        .status(400)
        .json({
          message: "New password must be different from the current one",
        });
    }

    // req.user doesn't carry the password hash, so fetch it
    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = { updateProfileImage, changePassword };
