import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getBookingRequest,
  bookingActionRequest,
} from "../services/bookingApi";
import BookingStatus from "../components/bookings/BookingStatus";
import { formatCurrency } from "../utils/formatCurrency";

const BookingDetails = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [myRole, setMyRole] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offerPrice, setOfferPrice] = useState("");

  const load = () =>
    getBookingRequest(id)
      .then((d) => {
        setBooking(d.booking);
        setMyRole(d.myRole);
      })
      .catch(() => setError("Booking not found"));

  useEffect(() => {
    load();
  }, [id]);

  const act = async (action, payload) => {
    setBusy(true);
    setError("");
    try {
      await bookingActionRequest(id, action, payload);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const cancel = () => {
    const reason = window.prompt("Reason for cancelling (optional):");
    if (reason === null) return;
    act("cancel", { reason });
  };

  if (error && !booking) return <p className="p-8 text-center">{error}</p>;
  if (!booking) return <p className="p-8 text-center">Loading...</p>;

  const s = booking.status;
  const isProvider = myRole === "provider";
  const isCustomer = myRole === "customer";

  const btn = "rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-brand">
            {booking.service?.title}
          </h1>
          <BookingStatus status={s} />
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div>
            <dt className="text-gray-500">
              {isProvider ? "Customer" : "Provider"}
            </dt>
            <dd>
              {isProvider
                ? booking.customer?.fullName
                : booking.provider?.fullName}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Date</dt>
            <dd>
              {new Date(booking.scheduledDate).toLocaleDateString()}{" "}
              {booking.scheduledTime}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Location</dt>
            <dd>
              {booking.location.address},{" "}
              {booking.location.area && `${booking.location.area}, `}
              {booking.location.city}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Task details</dt>
            <dd>{booking.description}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Price</dt>
            <dd className="text-lg font-bold">
              {formatCurrency(booking.agreedPrice)}
            </dd>
          </div>
          {booking.cancellationReason && (
            <div>
              <dt className="text-gray-500">Cancellation reason</dt>
              <dd>{booking.cancellationReason}</dd>
            </div>
          )}
        </dl>

        {error && (
          <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {isProvider && s === "pending" && (
            <>
              <button
                disabled={busy}
                onClick={() => act("accept")}
                className={`${btn} bg-brand text-white`}
              >
                Accept
              </button>
              <button
                disabled={busy}
                onClick={() => act("decline")}
                className={`${btn} bg-red-600 text-white`}
              >
                Decline
              </button>
              <input
                type="number"
                min="0"
                placeholder="New price"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                className="w-28 rounded-lg border border-gray-300 p-2 text-sm"
              />
              <button
                disabled={busy || !offerPrice}
                onClick={() =>
                  act("counter-offer", { price: Number(offerPrice) })
                }
                className={`${btn} bg-accent`}
              >
                Counter-offer
              </button>
            </>
          )}

          {isCustomer && s === "counter_offer" && (
            <button
              disabled={busy}
              onClick={() => act("accept-offer")}
              className={`${btn} bg-brand text-white`}
            >
              Accept new offer
            </button>
          )}

          {isProvider && s === "accepted" && (
            <button
              disabled={busy}
              onClick={() => act("start")}
              className={`${btn} bg-brand text-white`}
            >
              Start service
            </button>
          )}

          {isProvider && s === "in_progress" && (
            <button
              disabled={busy}
              onClick={() => act("complete")}
              className={`${btn} bg-brand text-white`}
            >
              Mark complete
            </button>
          )}

          {["pending", "accepted", "counter_offer"].includes(s) && (
            <button
              disabled={busy}
              onClick={cancel}
              className={`${btn} border border-gray-300`}
            >
              Cancel booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;
