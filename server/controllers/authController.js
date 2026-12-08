const crypto = require("crypto");
const { sendEmail } = require("../services/emailService");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

const formatUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  location: user.location,
  profileImage: user.profileImage,
});

// Register
const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, phone, role, location } = req.body;

    if (!fullName || !email || !password || !phone || !location) {
      return res
        .status(400)
        .json({ message: "Please provide all required fields" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    const allowedRoles = ["seeker", "provider"];
    const safeRole = allowedRoles.includes(role) ? role : "seeker";

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      phone,
      role: safeRole,
      location,
    });

    return res.status(201).json({
      message: "Registration successful",
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Registration failed", error: error.message });
  }
};

// Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.isActive === false) {
      return res
        .status(403)
        .json({ message: "This account has been deactivated" });
    }

    return res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// Get current user (needs the protect middleware)
const getMe = async (req, res) => {
  return res.status(200).json({ user: formatUser(req.user) });
};
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  // Same answer whether or not the email exists
  const generic = {
    message: "If an account exists for that email, a reset link has been sent.",
  };

  try {
    const email = (req.body.email || "").toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ message: "Please enter your email" });
    }

    const user = await User.findOne({ email });
    if (!user || user.isActive === false) {
      return res.status(200).json(generic);
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    await User.updateOne(
      { _id: user._id },
      {
        passwordResetToken: hashToken(rawToken),
        passwordResetExpires: new Date(Date.now() + 15 * 60 * 1000),
      }
    );

    const link = `${
      process.env.CLIENT_URL || "http://localhost:5173"
    }/reset-password/${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your HandyMate password",
        text: `Hi ${user.fullName},\n\nUse this link to reset your password. It expires in 15 minutes:\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
        html: `<p>Hi ${user.fullName},</p><p>Use the button below to reset your password. The link expires in 15 minutes.</p><p><a href="${link}">Reset my password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
      });
    } catch (mailError) {
      console.error("Reset email failed:", mailError.message);
    }

    return res.status(200).json(generic);
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

// POST /api/auth/reset-password   body: { token, password }
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res
        .status(400)
        .json({ message: "Token and new password are required" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({
      passwordResetToken: hashToken(token),
      passwordResetExpires: { $gt: new Date() },
    }).select("+password");

    if (!user) {
      return res
        .status(400)
        .json({ message: "This reset link is invalid or has expired" });
    }

    user.password = await bcrypt.hash(password, 10);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res
      .status(200)
      .json({ message: "Password reset successful. You can now log in." });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
module.exports = {
  registerUser,
  loginUser,
  getMe,
  forgotPassword,
  resetPassword,
};
