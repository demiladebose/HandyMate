import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getNotificationsRequest } from "../../services/notificationApi";

const NotificationBell = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    const check = () =>
      getNotificationsRequest()
        .then((d) => active && setCount(d.unreadCount))
        .catch(() => {});

    check();
    const timer = setInterval(check, 30000); // every 30 seconds
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <Link
      to="/notifications"
      className="relative rounded-lg px-3 py-2 text-lg"
      aria-label="Notifications"
    >
      🔔
      {count > 0 && (
        <span className="absolute -right-1 top-0 rounded-full bg-red-600 px-1.5 text-xs font-bold text-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
};

export default NotificationBell;
