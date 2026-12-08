import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ProfileImageUpload from "../components/common/ProfileImageUpload";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  if (user.role === "admin") return <Navigate to="/admin" replace />;

  const isProvider = user.role === "provider";

  const actions = isProvider
    ? [
        {
          title: "My provider profile",
          description: "Manage your public profile and professional details.",
          to: "/provider/profile",
          icon: "01",
        },
        {
          title: "My services",
          description: "Manage the services you offer to customers.",
          to: "/provider/services",
          icon: "02",
        },
        {
          title: "Bookings",
          description: "View customer requests and your bookings.",
          to: "/bookings",
          icon: "03",
        },
      ]
    : [
        {
          title: "Explore services",
          description: "Find the right help for your everyday needs.",
          to: "/services",
          icon: "01",
        },
        {
          title: "My bookings",
          description: "Keep track of services you have booked.",
          to: "/bookings",
          icon: "02",
        },
      ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 border-b border-[#E4E0D7] pb-9 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
              YOUR HANDYMATE SPACE
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#214C3D] sm:text-4xl">
              Hello, {user.fullName?.split(" ")[0]}.
            </h1>
            <p className="mt-3 text-sm text-[#77786F]">
              Welcome back. What would you like to get done today?
            </p>
          </div>

          <div className="bg-white px-5 py-4">
            <ProfileImageUpload />
            <p className="mt-3 font-semibold capitalize text-[#214C3D]">
              {user.role}
            </p>
            <p className="text-sm text-[#77786F]">{user.location}</p>
            <Link
              to="/account/password"
              className="mt-2 block text-sm font-semibold text-[#214C3D]"
            >
              Change password
            </Link>
          </div>
        </div>

        <section className="py-10">
          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              QUICK ACCESS
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-[#214C3D]">
              Your workspace
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {actions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="group border border-[#E7E3D9] bg-white p-7 transition hover:-translate-y-1 hover:border-[#B6C7B9] hover:shadow-sm"
              >
                <span className="text-sm font-semibold tracking-widest text-[#B58B43]">
                  {action.icon}
                </span>
                <h3 className="mt-7 text-xl font-semibold text-[#214C3D]">
                  {action.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#77786F]">
                  {action.description}
                </p>
                <p className="mt-6 text-sm font-semibold text-[#214C3D]">
                  Open section{" "}
                  <span className="ml-2 transition group-hover:ml-4">→</span>
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-3 flex flex-col justify-between gap-5 bg-[#214C3D] p-7 sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Need to step away?
            </h2>
            <p className="mt-2 text-sm text-white/70">
              You can safely log out of your HandyMate account.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="self-start border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-[#214C3D]"
          >
            Log out
          </button>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
