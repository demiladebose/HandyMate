import { useAuth } from "../hooks/useAuth";

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-bold text-brand">Hello, {user.fullName}</h1>
      <p className="mt-2 text-gray-600">
        Role: {user.role} · Location: {user.location}
      </p>
      <button
        onClick={logout}
        className="mt-6 rounded-lg bg-accent px-4 py-2 font-semibold"
      >
        Log out
      </button>
    </div>
  );
};

export default Dashboard;
