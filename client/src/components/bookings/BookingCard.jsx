import { Link } from "react-router-dom";
import BookingStatus from "./BookingStatus";
import { formatCurrency } from "../../utils/formatCurrency";

const BookingCard = ({ booking, viewAs }) => {
  const other = viewAs === "provider" ? booking.customer : booking.provider;

  return (
    <Link
      to={`/bookings/${booking._id}`}
      className="group block border border-[#E9E5DC] bg-white p-5 transition hover:border-[#B6C7B9] hover:shadow-sm sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#EEECE3] text-xl text-[#214C3D]">
            ✦
          </div>

          <div>
            <h3 className="font-semibold text-[#214C3D] transition group-hover:text-[#A17B3D]">
              {booking.service?.title || "Service booking"}
            </h3>
            <p className="mt-1 text-sm text-[#77786F]">
              {viewAs === "provider" ? "Customer" : "Provider"}:{" "}
              {other?.fullName || "Not available"}
            </p>
          </div>
        </div>

        <BookingStatus status={booking.status} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEAE2] pt-4">
        <div>
          <p className="text-xs text-[#929188]">Scheduled date</p>
          <p className="mt-1 text-sm font-medium text-[#526458]">
            {booking.scheduledDate
              ? new Date(booking.scheduledDate).toLocaleDateString()
              : "Not scheduled"}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-[#929188]">Agreed price</p>
          <p className="mt-1 font-semibold text-[#214C3D]">
            {formatCurrency(booking.agreedPrice)}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default BookingCard;
