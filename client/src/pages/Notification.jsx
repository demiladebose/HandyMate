import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getNotificationsRequest,
  markReadRequest,
  markAllReadRequest,
} from "../services/notificationApi";

const Notifications = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    getNotificationsRequest()
      .then((d) => {
        setItems(d.notifications);
        setUnread(d.unreadCount);
      })
      .catch(() => setError("Could not load notifications"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const open = async (n) => {
    if (!n.isRead) await markReadRequest(n._id).catch(() => {});
    if (n.relatedBooking) navigate(`/bookings/${n.relatedBooking}`);
    else load();
  };

  const readAll = async () => {
    await markAllReadRequest().catch(() => {});
    load();
  };

  if (loading) return <p className="p-8 text-center">Loading...</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Notifications</h1>
        {unread > 0 && (
          <button
            onClick={readAll}
            className="text-sm font-semibold text-brand"
          >
            Mark all as read
          </button>
        )}
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {!error && items.length === 0 && (
        <p className="text-gray-500">You have no notifications yet.</p>
      )}

      <div className="space-y-3">
        {items.map((n) => (
          <button
            key={n._id}
            onClick={() => open(n)}
            className={`block w-full rounded-2xl p-4 text-left shadow-sm ${
              n.isRead ? "bg-white" : "border-l-4 border-accent bg-white"
            }`}
          >
            <p
              className={`text-sm ${
                n.isRead ? "text-gray-700" : "font-semibold text-brand"
              }`}
            >
              {n.title}
            </p>
            <p className="text-sm text-gray-600">{n.message}</p>
            <p className="mt-1 text-xs text-gray-400">
              {new Date(n.createdAt).toLocaleString()}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
