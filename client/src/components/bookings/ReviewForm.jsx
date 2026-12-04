import { useState } from "react";
import { createReviewRequest } from "../../services/reviewApi";

const ReviewForm = ({ bookingId, onDone }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return setError("Please choose a rating");
    setError("");
    setSubmitting(true);
    try {
      await createReviewRequest({ bookingId, rating, comment });
      onDone();
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-8 border-t pt-6">
      <h2 className="mb-3 font-semibold text-brand">Rate this service</h2>
      {error && (
        <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mb-4 flex gap-1 text-3xl">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => setRating(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className={n <= rating ? "text-accent" : "text-gray-300"}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={1000}
        placeholder="Tell others about your experience (optional)"
        className="mb-4 w-full rounded-lg border border-gray-300 p-2 focus:outline-brand-light"
      />

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-brand px-5 py-2 font-semibold text-white disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
};

export default ReviewForm;
