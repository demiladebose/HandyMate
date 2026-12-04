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
      .then((data) => {
        setItems(data.notifications || []);
        setUnread(data.unreadCount || 0);
        setError("");
      })
      .catch(() => setError("Could not load notifications."))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const open = async (notification) => {
    if (!notification.isRead) {
      await markReadRequest(notification._id).catch(() => {});
    }

    if (notification.relatedBooking) {
      navigate(`/bookings/${notification.relatedBooking}`);
    } else {
      load();
    }
  };

  const readAll = async () => {
    await markAllReadRequest().catch(() => {});
    load();
  };

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4E0D7] pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              STAY IN THE LOOP
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#214C3D]">
              Notifications
            </h1>
            <p className="mt-2 text-sm text-[#77786F]">
              Updates about your bookings and activity.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="bg-[#EEECE3] px-3 py-2 text-xs font-medium text-[#214C3D]">
              {unread} unread
            </span>
            {unread > 0 && (
              <button
                onClick={readAll}
                className="text-sm font-semibold text-[#214C3D] underline decoration-[#D7A542] underline-offset-4"
              >
                Mark all read
              </button>
            )}
          </div>
        </div>

        <div className="mt-8">
          {loading && (
            <p className="py-12 text-center text-sm text-[#77786F]">
              Loading notifications...
            </p>
          )}

          {error && (
            <div className="bg-red-50 p-4 text-sm text-red-700">{error}</div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="border border-dashed border-[#DCD7CC] bg-white px-6 py-16 text-center">
              <span className="text-3xl text-[#B58B43]">◇</span>
              <h2 className="mt-4 font-semibold text-[#214C3D]">
                You're all caught up
              </h2>
              <p className="mt-2 text-sm text-[#77786F]">
                New notifications will appear here.
              </p>
            </div>
          )}

          {!loading && !error && (
            <div className="divide-y divide-[#EEEAE2] border border-[#E9E5DC] bg-white">
              {items.map((notification) => (
                <button
                  key={notification._id}
                  onClick={() => open(notification)}
                  className={`flex w-full gap-4 p-5 text-left transition hover:bg-[#FAF9F5] sm:p-6 ${
                    !notification.isRead ? "bg-[#F8F7F1]" : ""
                  }`}
                >
                  <span
                    className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                      notification.isRead ? "bg-[#DCD7CC]" : "bg-[#D7A542]"
                    }`}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap justify-between gap-2">
                      <h3
                        className={`text-sm ${
                          notification.isRead
                            ? "font-medium text-[#526458]"
                            : "font-semibold text-[#214C3D]"
                        }`}
                      >
                        {notification.title}
                      </h3>
                      {!notification.isRead && (
                        <span className="text-xs font-medium text-[#A17B3D]">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-6 text-[#77786F]">
                      {notification.message}
                    </p>

                    <p className="mt-3 text-xs text-[#929188]">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Notifications;
