import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  UserRound,
  FileText,
  Wallet,
  CheckCircle2,
  XCircle,
  Play,
  Check,
  Send,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getBookingRequest,
  bookingActionRequest,
} from "../services/bookingApi";

import BookingStatus from "../components/bookings/BookingStatus";
import { formatCurrency } from "../utils/formatCurrency";
import ReviewForm from "../components/bookings/ReviewForm";
import { getBookingReviewRequest } from "../services/reviewApi";

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [myRole, setMyRole] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offerPrice, setOfferPrice] = useState("");
  const [review, setReview] = useState(null);
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeDetails, setDisputeDetails] = useState("");
  const load = async () => {
    try {
      const d = await getBookingRequest(id);

      setBooking(d.booking);
      setMyRole(d.myRole);

      if (d.booking.status === "completed") {
        const r = await getBookingReviewRequest(id).catch(() => ({
          review: null,
        }));

        setReview(r.review);
      } else {
        setReview(null);
      }
    } catch {
      setError("Booking not found. Please try again.");
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const act = async (action, payload) => {
    setBusy(true);
    setError("");

    try {
      await bookingActionRequest(id, action, payload);
      if (action === "counter-offer") {
        setOfferPrice("");
      }
      await load();
    } catch (err) {
      setError(
        err.response?.data?.message || "Action failed. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const cancel = () => {
    const reason = window.prompt("Reason for cancelling (optional):");

    if (reason === null) return;

    act("cancel", { reason });
  };
  const submitDispute = async (e) => {
    e.preventDefault();

    if (disputeReason.trim().length < 5) {
      setError("Please enter a reason with at least 5 characters.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await bookingActionRequest(id, "dispute", {
        reason: disputeReason.trim(),
        details: disputeDetails.trim(),
      });

      setDisputeReason("");
      setDisputeDetails("");
      setShowDisputeForm(false);

      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not submit your dispute. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  if (error && !booking) {
    return (
      <main className="min-h-screen bg-[#F7F5EF] px-5 py-16">
        <div className="mx-auto max-w-xl border border-[#E4E0D7] bg-white p-10 text-center">
          <AlertCircle
            size={34}
            strokeWidth={1.5}
            className="mx-auto text-[#A17B3D]"
          />
          <h2 className="mt-4 text-xl font-semibold text-[#214C3D]">
            Booking unavailable
          </h2>
          <p className="mt-2 text-sm text-[#77786F]">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex items-center gap-2 bg-[#214C3D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#183B2F]"
          >
            <ArrowLeft size={16} />
            Go back
          </button>
        </div>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="min-h-screen bg-[#F7F5EF] px-5 py-16">
        <div className="mx-auto max-w-2xl border border-[#E4E0D7] bg-white p-12 text-center">
          <LoaderCircle
            size={30}
            className="mx-auto animate-spin text-[#214C3D]"
          />
          <p className="mt-4 text-sm text-[#77786F]">
            Loading booking details...
          </p>
        </div>
      </main>
    );
  }

  const s = booking.status;
  const isProvider = myRole === "provider";
  const isCustomer = myRole === "customer";

  const location = booking.location || {};
  const otherPerson = isProvider
    ? booking.customer?.fullName
    : booking.provider?.fullName;

  const formattedDate = booking.scheduledDate
    ? new Date(booking.scheduledDate).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not specified";

  const detailRows = [
    {
      icon: UserRound,
      label: isProvider ? "Customer" : "Service provider",
      value: otherPerson || "Not available",
    },
    {
      icon: CalendarDays,
      label: "Scheduled date",
      value: formattedDate,
    },
    {
      icon: Clock3,
      label: "Scheduled time",
      value: booking.scheduledTime || "Not specified",
    },
    {
      icon: MapPin,
      label: "Service location",
      value:
        [location.address, location.area, location.city]
          .filter(Boolean)
          .join(", ") || "Location not provided",
    },
  ];

  const primaryButton =
    "inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Back navigation */}
        <button
          onClick={() => navigate(-1)}
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#77786F] transition hover:text-[#214C3D]"
        >
          <ArrowLeft size={17} />
          Back
        </button>

        {/* Booking heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
              Booking information
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#214C3D] sm:text-3xl">
              Booking details
            </h1>
            <p className="mt-2 text-sm text-[#77786F]">
              View and manage your service booking.
            </p>
          </div>

          <div className="self-start sm:self-auto">
            <BookingStatus status={s} />
          </div>
        </div>

        {/* Main booking card */}
        <div className="overflow-hidden border border-[#E4E0D7] bg-white">
          {/* Service title */}
          <div className="border-b border-[#EAE6DE] px-6 py-6 sm:px-8">
            <p className="text-xs font-medium uppercase tracking-wide text-[#929188]">
              Requested service
            </p>

            <h2 className="mt-2 text-xl font-semibold text-[#214C3D] sm:text-2xl">
              {booking.service?.title || "Service booking"}
            </h2>

            {booking.service?.category?.name && (
              <span className="mt-3 inline-block bg-[#F1F0E9] px-3 py-1.5 text-xs font-medium text-[#526458]">
                {booking.service.category.name}
              </span>
            )}
          </div>

          <div className="space-y-8 px-6 py-7 sm:px-8">
            {/* Booking information */}
            <section>
              <h3 className="mb-5 text-sm font-semibold uppercase tracking-wide text-[#214C3D]">
                Booking information
              </h3>

              <div className="grid gap-6 sm:grid-cols-2">
                {detailRows.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F1F0E9] text-[#214C3D]">
                        <Icon size={18} strokeWidth={1.6} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-[#929188]">{item.label}</p>
                        <p className="mt-1 break-words text-sm font-medium leading-6 text-[#343D37]">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="border-t border-[#EAE6DE]" />

            {/* Task description */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <FileText size={17} className="text-[#A17B3D]" />
                <h3 className="text-sm font-semibold text-[#214C3D]">
                  Task description
                </h3>
              </div>

              <div className="bg-[#F8F7F3] p-4">
                <p className="whitespace-pre-wrap text-sm leading-7 text-[#62675F]">
                  {booking.description || "No additional details provided."}
                </p>
              </div>
            </section>

            {/* Price */}
            <section className="border border-[#E4E0D7] bg-[#F8F7F3] p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center bg-white text-[#A17B3D]">
                    <Wallet size={19} strokeWidth={1.6} />
                  </div>

                  <div>
                    <p className="text-xs text-[#77786F]">
                      Agreed booking price
                    </p>
                    <p className="mt-1 text-xs text-[#929188]">
                      Amount for this service
                    </p>
                  </div>
                </div>

                <p className="text-xl font-semibold text-[#214C3D] sm:text-2xl">
                  {formatCurrency(booking.agreedPrice)}
                </p>
              </div>
            </section>

            {/* Cancellation information */}
            {booking.cancellationReason && (
              <section className="border border-red-100 bg-red-50/70 p-4">
                <div className="flex items-center gap-2 text-red-700">
                  <XCircle size={17} />
                  <h3 className="text-sm font-semibold">Cancellation reason</h3>
                </div>

                <p className="mt-2 text-sm leading-6 text-red-700">
                  {booking.cancellationReason}
                </p>
              </section>
            )}
            {/* Existing dispute information */}
            {booking.dispute && (
              <section className="border border-[#E4D5B8] bg-[#FBF8F0] p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-[#214C3D]">
                    Dispute information
                  </h3>

                  <span className="bg-[#EFE6D3] px-3 py-1 text-xs font-semibold capitalize text-[#896630]">
                    {booking.dispute.status}
                  </span>
                </div>

                <p className="mt-4 text-xs font-medium uppercase tracking-wide text-[#929188]">
                  Reason
                </p>

                <p className="mt-1 text-sm leading-6 text-[#343D37]">
                  {booking.dispute.reason}
                </p>

                {booking.dispute.details && (
                  <>
                    <p className="mt-4 text-xs font-medium uppercase tracking-wide text-[#929188]">
                      Additional details
                    </p>

                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#62675F]">
                      {booking.dispute.details}
                    </p>
                  </>
                )}

                {booking.dispute.resolutionNotes && (
                  <div className="mt-4 border-t border-[#E4D5B8] pt-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#929188]">
                      Admin decision
                    </p>

                    <p className="mt-1 text-sm leading-6 text-[#343D37]">
                      {booking.dispute.resolutionNotes}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* Error message */}
            {error && (
              <div className="flex items-start gap-2 border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Booking actions */}
            {isProvider && s === "pending" && (
              <section className="border-t border-[#EAE6DE] pt-7">
                <h3 className="text-sm font-semibold text-[#214C3D]">
                  Respond to this booking
                </h3>
                <p className="mt-1 text-sm text-[#77786F]">
                  Accept the request, decline it, or propose a different price.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    disabled={busy}
                    onClick={() => act("accept")}
                    className={`${primaryButton} bg-[#214C3D] text-white hover:bg-[#183B2F]`}
                  >
                    <CheckCircle2 size={17} />
                    Accept booking
                  </button>

                  <button
                    disabled={busy}
                    onClick={() => act("decline")}
                    className={`${primaryButton} border border-red-200 text-red-700 hover:bg-red-50`}
                  >
                    <XCircle size={17} />
                    Decline
                  </button>
                </div>

                <div className="mt-6 border-t border-[#EAE6DE] pt-5">
                  <label className="mb-2 block text-sm font-medium text-[#343D37]">
                    Propose a different price
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="Enter your proposed price"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      className="min-w-0 flex-1 border border-[#DCD8CE] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#214C3D]"
                    />

                    <button
                      disabled={
                        busy ||
                        offerPrice === "" ||
                        !Number.isFinite(Number(offerPrice)) ||
                        Number(offerPrice) < 0
                      }
                      onClick={() =>
                        act("counter-offer", {
                          price: Number(offerPrice),
                        })
                      }
                      className={`${primaryButton} bg-[#A17B3D] text-white hover:bg-[#896630]`}
                    >
                      <Send size={16} />
                      Send counter-offer
                    </button>
                  </div>
                </div>
              </section>
            )}

            {isCustomer && s === "counter_offer" && (
              <section className="border-t border-[#EAE6DE] pt-7">
                <h3 className="text-sm font-semibold text-[#214C3D]">
                  New price proposed
                </h3>
                <p className="mt-1 text-sm text-[#77786F]">
                  The provider has proposed a new price. You can accept the
                  offer below.
                </p>

                <button
                  disabled={busy}
                  onClick={() => act("accept-offer")}
                  className={`${primaryButton} mt-5 bg-[#214C3D] text-white hover:bg-[#183B2F]`}
                >
                  <CheckCircle2 size={17} />
                  Accept new offer
                </button>
              </section>
            )}

            {isProvider && s === "accepted" && (
              <section className="border-t border-[#EAE6DE] pt-7">
                <h3 className="text-sm font-semibold text-[#214C3D]">
                  Ready to begin?
                </h3>
                <p className="mt-1 text-sm text-[#77786F]">
                  Start the service when you are ready to begin the customer's
                  request.
                </p>

                <button
                  disabled={busy}
                  onClick={() => act("start")}
                  className={`${primaryButton} mt-5 bg-[#214C3D] text-white hover:bg-[#183B2F]`}
                >
                  <Play size={17} />
                  Start service
                </button>
              </section>
            )}

            {isProvider && s === "in_progress" && (
              <section className="border-t border-[#EAE6DE] pt-7">
                <h3 className="text-sm font-semibold text-[#214C3D]">
                  Service in progress
                </h3>
                <p className="mt-1 text-sm text-[#77786F]">
                  Once the work is finished, mark this booking as completed.
                </p>

                <button
                  disabled={busy}
                  onClick={() => act("complete")}
                  className={`${primaryButton} mt-5 bg-[#214C3D] text-white hover:bg-[#183B2F]`}
                >
                  <Check size={17} />
                  Mark as completed
                </button>
              </section>
            )}

            {/* Cancel booking */}
            {["pending", "accepted", "counter_offer"].includes(s) && (
              <div className="border-t border-[#EAE6DE] pt-6">
                <button
                  disabled={busy}
                  onClick={cancel}
                  className="text-sm font-medium text-[#A14C43] transition hover:text-red-800 disabled:opacity-50"
                >
                  Cancel this booking
                </button>
              </div>
            )}

            {busy && (
              <div className="flex items-center gap-2 text-xs text-[#77786F]">
                <LoaderCircle size={15} className="animate-spin" />
                Processing your request...
              </div>
            )}
            {/* Raise a dispute */}
            {["in_progress", "completed"].includes(s) &&
              booking.dispute?.status !== "open" && (
                <section className="border-t border-[#EAE6DE] pt-7">
                  {!showDisputeForm ? (
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="text-sm font-semibold text-[#214C3D]">
                          Having a problem with this booking?
                        </h3>

                        <p className="mt-1 text-sm text-[#77786F]">
                          Contact the admin by raising a dispute for this
                          booking.
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setShowDisputeForm(true)}
                        className="inline-flex items-center justify-center gap-2 border border-[#A17B3D] px-5 py-3 text-sm font-semibold text-[#896630] transition hover:bg-[#FBF8F0] disabled:opacity-50"
                      >
                        <AlertCircle size={17} />
                        Raise a dispute
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={submitDispute} className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold text-[#214C3D]">
                          Raise a booking dispute
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-[#77786F]">
                          Explain what went wrong. Your complaint will be sent
                          to the HandyMate admin for review.
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-[#343D37]">
                          Reason for dispute
                        </label>

                        <input
                          type="text"
                          required
                          minLength={5}
                          maxLength={500}
                          value={disputeReason}
                          onChange={(e) => setDisputeReason(e.target.value)}
                          placeholder="Briefly explain the problem"
                          className="w-full border border-[#DCD8CE] bg-white px-4 py-3 text-sm outline-none focus:border-[#214C3D]"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-[#343D37]">
                          Additional details
                          <span className="ml-2 font-normal text-[#929188]">
                            Optional
                          </span>
                        </label>

                        <textarea
                          rows={4}
                          maxLength={2000}
                          value={disputeDetails}
                          onChange={(e) => setDisputeDetails(e.target.value)}
                          placeholder="Provide any additional information that may help the admin review your complaint."
                          className="w-full resize-y border border-[#DCD8CE] bg-white px-4 py-3 text-sm outline-none focus:border-[#214C3D]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          disabled={busy || disputeReason.trim().length < 5}
                          className={`${primaryButton} bg-[#214C3D] text-white hover:bg-[#183B2F]`}
                        >
                          <Send size={16} />
                          Submit dispute
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setShowDisputeForm(false);
                            setDisputeReason("");
                            setDisputeDetails("");
                          }}
                          className={`${primaryButton} border border-[#E4E0D7] text-[#77786F] hover:bg-[#F8F7F3]`}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}
            {/* Review section */}
            {s === "completed" && (
              <section className="border-t border-[#EAE6DE] pt-7">
                <div className="mb-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#A17B3D]">
                    Booking completed
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-[#214C3D]">
                    {review ? "Your booking review" : "Share your experience"}
                  </h3>
                </div>

                {review && (
                  <div className="border border-[#E4E0D7] bg-[#F8F7F3] p-5">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <span
                          key={index}
                          className={
                            index < review.rating
                              ? "text-[#A17B3D]"
                              : "text-[#D8D5CC]"
                          }
                        >
                          ★
                        </span>
                      ))}
                      <span className="ml-2 text-xs text-[#77786F]">
                        {review.rating}/5
                      </span>
                    </div>

                    {review.comment && (
                      <p className="mt-3 text-sm leading-6 text-[#62675F]">
                        {review.comment}
                      </p>
                    )}
                  </div>
                )}

                {!review && isCustomer && (
                  <ReviewForm bookingId={id} onDone={load} />
                )}

                {!review && isProvider && (
                  <p className="text-sm text-[#77786F]">
                    The customer can now leave a review for this completed
                    booking.
                  </p>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default BookingDetails;
