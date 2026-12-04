import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { getNotificationsRequest } from "../../services/notificationApi";

const NotificationBell = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;

    const checkNotifications = () => {
      getNotificationsRequest()
        .then((data) => {
          if (active) {
            setCount(data.unreadCount || 0);
          }
        })
        .catch(() => {});
    };

    checkNotifications();

    const timer = setInterval(checkNotifications, 30000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <Link
      to="/notifications"
      aria-label={`Notifications${count > 0 ? `, ${count} unread` : ""}`}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-900"
    >
      <Bell size={21} strokeWidth={1.8} />

      {count > 0 && (
        <span className="absolute right-1 top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
};

export default NotificationBell;
