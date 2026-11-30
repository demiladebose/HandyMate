import { Link } from "react-router-dom";
import BookingStatus from "./BookingStatus";
import { formatCurrency } from "../../utils/formatCurrency";

const BookingCard = ({ booking, viewAs }) => {
  const other = viewAs === "provider" ? booking.customer : booking.provider;

  return (
    <Link
      to={`/bookings/${booking._id}`}
      className="block rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-brand">{booking.service?.title}</h3>
          <p className="text-sm text-gray-500">
            {viewAs === "provider" ? "Customer" : "Provider"}: {other?.fullName}
          </p>
        </div>
        <BookingStatus status={booking.status} />
      </div>
      <div className="mt-3 flex justify-between text-sm text-gray-600">
        <span>{new Date(booking.scheduledDate).toLocaleDateString()}</span>
        <span className="font-semibold">
          {formatCurrency(booking.agreedPrice)}
        </span>
      </div>
    </Link>
  );
};

export default BookingCard;
