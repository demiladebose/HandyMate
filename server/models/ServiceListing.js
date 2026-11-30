const mongoose = require("mongoose");

const serviceListingSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    images: [{ type: String }],
    price: { type: Number, required: true, min: 0 },
    pricingType: {
      type: String,
      enum: ["fixed", "hourly", "per_item", "negotiable"],
      default: "fixed",
    },
    estimatedDuration: { type: Number, min: 0 }, // in hours
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Indexes for the search you'll build next
serviceListingSchema.index({ category: 1, price: 1 });
serviceListingSchema.index({ provider: 1 });
serviceListingSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("ServiceListing", serviceListingSchema);
