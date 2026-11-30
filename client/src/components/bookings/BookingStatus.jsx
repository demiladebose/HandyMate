const styles = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-blue-100 text-blue-800",
  counter_offer: "bg-purple-100 text-purple-800",
  in_progress: "bg-indigo-100 text-indigo-800",
  completed: "bg-green-100 text-green-700",
  declined: "bg-red-100 text-red-700",
  cancelled: "bg-gray-200 text-gray-600",
  disputed: "bg-orange-100 text-orange-800",
};

const BookingStatus = ({ status }) => (
  <span
    className={`rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}
  >
    {status.replace("_", " ")}
  </span>
);

export default BookingStatus;
