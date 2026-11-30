// Each action says: which statuses it may start from, where it leads,
// and who is allowed to perform it.
const ACTIONS = {
  accept: { from: ["pending"], to: "accepted", by: "provider" },
  decline: { from: ["pending"], to: "declined", by: "provider" },
  "counter-offer": { from: ["pending"], to: "counter_offer", by: "provider" },
  "accept-offer": { from: ["counter_offer"], to: "accepted", by: "customer" },
  start: { from: ["accepted"], to: "in_progress", by: "provider" },
  complete: { from: ["in_progress"], to: "completed", by: "provider" },
  cancel: {
    from: ["pending", "accepted", "counter_offer"],
    to: "cancelled",
    by: "either",
  },
  dispute: { from: ["in_progress", "completed"], to: "disputed", by: "either" },
};

const getRole = (booking, userId) => {
  if (booking.customer.toString() === userId.toString()) return "customer";
  if (booking.provider.toString() === userId.toString()) return "provider";
  return null;
};

// Applies an action to a booking, or returns { error, status }.
const applyAction = (booking, actionName, user, payload = {}) => {
  const action = ACTIONS[actionName];
  if (!action) return { error: "Unknown action", status: 400 };

  const role = getRole(booking, user._id);
  if (!role) return { error: "Booking not found", status: 404 };

  if (action.by !== "either" && action.by !== role) {
    return { error: `Only the ${action.by} can do this`, status: 403 };
  }

  if (!action.from.includes(booking.status)) {
    return {
      error: `Cannot ${actionName} a booking that is ${booking.status}`,
      status: 400,
    };
  }

  // Action-specific data
  if (actionName === "counter-offer") {
    const { price, scheduledDate } = payload;
    if (price === undefined && !scheduledDate) {
      return { error: "Provide a new price or date", status: 400 };
    }
    if (price !== undefined) {
      if (Number.isNaN(Number(price)) || Number(price) < 0) {
        return { error: "Invalid price", status: 400 };
      }
      booking.agreedPrice = Number(price);
    }
    if (scheduledDate) {
      const d = new Date(scheduledDate);
      if (Number.isNaN(d.getTime()) || d < new Date()) {
        return { error: "Invalid or past date", status: 400 };
      }
      booking.scheduledDate = d;
    }
  }

  if (actionName === "cancel") {
    booking.cancellationReason = payload.reason || "";
    booking.cancelledAt = new Date();
  }
  if (actionName === "complete") booking.completedAt = new Date();

  booking.status = action.to;
  booking.statusHistory.push({ status: action.to, by: user._id });
  return { booking };
};

module.exports = { ACTIONS, applyAction, getRole };
