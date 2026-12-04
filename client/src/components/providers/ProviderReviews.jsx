import { useEffect, useState } from "react";
import { getProviderReviewsRequest } from "../../services/reviewApi";

const ProviderReviews = ({ userId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    getProviderReviewsRequest(userId)
      .then((data) => setReviews(data.reviews || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return <p className="mt-5 text-sm text-[#77786F]">Loading reviews...</p>;
  }

  if (reviews.length === 0) {
    return (
      <div className="mt-5 border border-dashed border-[#DCD7CC] bg-[#F7F5EF] p-7 text-center">
        <p className="text-lg text-[#B58B43]">☆</p>
        <p className="mt-2 font-medium text-[#214C3D]">No reviews yet</p>
        <p className="mt-1 text-sm text-[#85867F]">
          Customer feedback will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      {reviews.map((review) => (
        <article
          key={review._id}
          className="border-b border-[#EEEAE2] pb-5 last:border-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEECE3] font-semibold text-[#214C3D]">
                {review.reviewer?.fullName?.charAt(0)?.toUpperCase() || "C"}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#214C3D]">
                  {review.reviewer?.fullName || "Customer"}
                </p>
                <p className="text-xs text-[#929188]">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <span className="text-sm tracking-wider text-[#D7A542]">
              {"★".repeat(review.rating)}
              <span className="text-[#DDD9CF]">
                {"★".repeat(Math.max(0, 5 - review.rating))}
              </span>
            </span>
          </div>

          {review.comment && (
            <p className="mt-4 text-sm leading-7 text-[#666B62]">
              {review.comment}
            </p>
          )}
        </article>
      ))}
    </div>
  );
};

export default ProviderReviews;
