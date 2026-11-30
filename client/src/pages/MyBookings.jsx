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
      .then((d) => setBookings(d.bookings))
      .catch(() => setError("Could not load bookings"))
      .finally(() => setLoading(false));
  }, [tab]);

  const tabClass = (active) =>
    `rounded-full px-4 py-1.5 text-sm ${
      active ? "bg-brand text-white" : "bg-white shadow-sm"
    }`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-brand">Bookings</h1>

      {user.role === "provider" && (
        <div className="mb-6 flex gap-2">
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

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && bookings.length === 0 && (
        <p className="text-gray-500">No bookings yet.</p>
      )}

      <div className="space-y-4">
        {bookings.map((b) => (
          <BookingCard key={b._id} booking={b} viewAs={tab} />
        ))}
      </div>
    </div>
  );
};

export default MyBookings;
