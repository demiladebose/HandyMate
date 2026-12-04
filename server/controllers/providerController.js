const ProviderProfile = require("../models/ProviderProfile");

const normalizeSkills = (skills) => {
  const list = Array.isArray(skills) ? skills : String(skills || "").split(",");
  return list
    .map((s) => String(s).trim())
    .filter(Boolean)
    .slice(0, 20);
};

const normalizeAreas = (areas) =>
  (Array.isArray(areas) ? areas : [])
    .map((a) => ({ city: a?.city?.trim(), area: a?.area?.trim() }))
    .filter((a) => a.city);

// POST /api/providers/profile
const createProfile = async (req, res) => {
  try {
    const existing = await ProviderProfile.findOne({ user: req.user._id });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Provider profile already exists" });
    }

    const { bio, skills, experienceYears, serviceAreas } = req.body;
    if (!bio || !bio.trim()) {
      return res.status(400).json({ message: "Bio is required" });
    }

    const profile = await ProviderProfile.create({
      user: req.user._id,
      bio,
      skills: normalizeSkills(skills),
      experienceYears: Number(experienceYears) || 0,
      serviceAreas: normalizeAreas(serviceAreas),
    });

    return res
      .status(201)
      .json({ message: "Provider profile created", profile });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/providers/me
const getMyProfile = async (req, res) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: "No provider profile yet" });
    }
    return res.status(200).json({ profile });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// PUT /api/providers/me  (only whitelisted fields can change)
const updateMyProfile = async (req, res) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: "No provider profile yet" });
    }

    const { bio, skills, experienceYears, serviceAreas } = req.body;
    if (bio !== undefined) profile.bio = bio;
    if (skills !== undefined) profile.skills = normalizeSkills(skills);
    if (experienceYears !== undefined)
      profile.experienceYears = Number(experienceYears) || 0;
    if (serviceAreas !== undefined)
      profile.serviceAreas = normalizeAreas(serviceAreas);

    await profile.save();
    return res.status(200).json({ message: "Profile updated", profile });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Update failed", error: error.message });
  }
};

// PUT /api/providers/me/availability
const updateAvailability = async (req, res) => {
  try {
    const { isAvailable } = req.body;
    if (typeof isAvailable !== "boolean") {
      return res
        .status(400)
        .json({ message: "isAvailable must be true or false" });
    }
    const profile = await ProviderProfile.findOneAndUpdate(
      { user: req.user._id },
      { isAvailable },
      { new: true }
    );
    if (!profile) {
      return res.status(404).json({ message: "No provider profile yet" });
    }
    return res.status(200).json({ profile });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/providers?city=Ibadan&page=1&limit=12  (public)
const getProviders = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);

    const filter = { isAvailable: true };
    if (req.query.city) {
      filter["serviceAreas.city"] = new RegExp(
        `^${req.query.city.trim()}$`,
        "i"
      );
    }

    const [providers, total] = await Promise.all([
      ProviderProfile.find(filter)
        .populate("user", "fullName location profileImage")
        .sort({ averageRating: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      ProviderProfile.countDocuments(filter),
    ]);

    return res.status(200).json({
      providers,
      page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/providers/:id  (public) - never exposes email or phone

const getProvider = async (req, res) => {
  try {
    const mongoose = require("mongoose");

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid provider ID" });
    }

    const profile = await ProviderProfile.findOne({
      $or: [{ _id: req.params.id }, { user: req.params.id }],
    }).populate("user", "fullName location profileImage");

    if (!profile) {
      return res.status(404).json({ message: "Provider not found" });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createProfile,
  getMyProfile,
  updateMyProfile,
  updateAvailability,
  getProviders,
  getProvider,
};
