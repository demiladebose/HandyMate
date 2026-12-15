const mongoose = require("mongoose");

const disputeSchema = new mongoose.Schema(
  {
    reason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    details: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    raisedAt: Date,
    previousStatus: {
      type: String,
      enum: ["in_progress", "completed"],
    },
    status: {
      type: String,
      enum: ["open", "resolved", "dismissed"],
      default: "open",
    },
    resolution: {
      type: String,
      enum: ["completed", "cancelled", ""],
      default: "",
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    resolvedAt: Date,
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceListing",
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    location: {
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      area: { type: String, trim: true, default: "" },
    },
    scheduledDate: { type: Date, required: true },
    scheduledTime: { type: String, default: "" },
    estimatedDuration: { type: Number, min: 0 },
    agreedPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "declined",
        "counter_offer",
        "in_progress",
        "completed",
        "cancelled",
        "disputed",
      ],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "pending", "paid", "failed", "refunded"],
      default: "unpaid",
    },
    cancellationReason: { type: String, default: "" },
    completedAt: Date,
    cancelledAt: Date,
    dispute: {
      type: disputeSchema,
      default: undefined,
    },
    statusHistory: [
      {
        status: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ provider: 1, createdAt: -1 });
bookingSchema.index({ status: 1, "dispute.status": 1 });

module.exports = mongoose.model("Booking", bookingSchema);
