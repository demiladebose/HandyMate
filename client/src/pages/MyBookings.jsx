import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { getBookingsRequest } from "../services/bookingApi";
import BookingCard from "../components/bookings/BookingCard";

const MyBookings = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(
    user.role === "provider" ? "provider" : "customer"
  );
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    getBookingsRequest({ as: tab })
      .then((data) => setBookings(data.bookings || []))
      .catch(() => setError("Could not load bookings. Please try again."))
      .finally(() => setLoading(false));
  }, [tab]);

  const tabClass = (active) =>
    `border-b-2 px-5 py-3 text-sm font-medium transition ${
      active
        ? "border-[#214C3D] text-[#214C3D]"
        : "border-transparent text-[#88877E] hover:text-[#214C3D]"
    }`;

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="border-b border-[#E4E0D7] pb-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
            YOUR ACTIVITY
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-[#214C3D]">
            Bookings
          </h1>
          <p className="mt-2 text-sm text-[#77786F]">
            Keep track of your service requests and appointments.
          </p>
        </div>

        {user.role === "provider" && (
          <div className="mt-7 flex border-b border-[#E4E0D7]">
            <button
              className={tabClass(tab === "provider")}
              onClick={() => setTab("provider")}
            >
              Requests to me
            </button>
            <button
              className={tabClass(tab === "customer")}
              onClick={() => setTab("customer")}
            >
              Bookings I made
            </button>
          </div>
        )}

        <div className="mt-8">
          {loading && (
            <p className="py-12 text-center text-sm text-[#77786F]">
              Loading your bookings...
            </p>
          )}

          {error && (
            <div className="bg-red-50 p-5 text-sm text-red-700">{error}</div>
          )}

          {!loading && !error && bookings.length === 0 && (
            <div className="border border-dashed border-[#DCD7CC] bg-white px-6 py-16 text-center">
              <p className="text-3xl text-[#B58B43]">◇</p>
              <h2 className="mt-4 text-xl font-semibold text-[#214C3D]">
                No bookings yet
              </h2>
              <p className="mt-2 text-sm text-[#77786F]">
                Your bookings will appear here when you make or receive a
                request.
              </p>
            </div>
          )}

          {!loading && !error && (
            <div className="grid gap-4">
              {bookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} viewAs={tab} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default MyBookings;
