const mongoose = require("mongoose");

const providerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    bio: { type: String, required: true, trim: true, maxlength: 1000 },
    skills: [{ type: String, trim: true }],
    experienceYears: { type: Number, default: 0, min: 0, max: 60 },
    serviceAreas: [
      {
        city: { type: String, trim: true },
        area: { type: String, trim: true },
      },
    ],
    verificationStatus: {
      type: String,
      enum: ["unverified", "pending", "verified", "rejected"],
      default: "unverified",
    },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    totalCompletedJobs: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

providerProfileSchema.index({ "serviceAreas.city": 1 });

module.exports = mongoose.model("ProviderProfile", providerProfileSchema);
