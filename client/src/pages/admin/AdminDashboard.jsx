import { useEffect, useState } from "react";
import * as adminApi from "../../services/adminApi";
import { formatCurrency } from "../../utils/formatCurrency";

const TABS = ["Overview", "Users", "Providers", "Categories", "Bookings"];

const box = "border border-[#E7E3D9] bg-white";
const input =
  "rounded-xl border border-[#E4E0D7] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#214C3D]";
const smallBtn =
  "border border-[#214C3D] px-3 py-1.5 text-xs font-semibold text-[#214C3D] transition hover:bg-[#214C3D] hover:text-white";

const Badge = ({ children, tone = "gray" }) => {
  const tones = {
    gray: "bg-gray-100 text-gray-600",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    yellow: "bg-yellow-100 text-yellow-800",
  };
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
};

/* ---------- Overview ---------- */
const Overview = () => {
  const [s, setS] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .getAdminStats()
      .then(setS)
      .catch(() => setError("Could not load stats"));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!s) return <p>Loading...</p>;

  const items = [
    ["Total users", s.users],
    ["Seekers", s.seekers],
    ["Providers", s.providers],
    ["Services listed", s.services],
    ["Total bookings", s.bookings],
    ["Pending bookings", s.pendingBookings],
    ["Completed bookings", s.completedBookings],
    ["Reviews", s.reviews],
    ["Awaiting verification", s.pendingVerifications],
    ["Completed job value", formatCurrency(s.completedValue)],
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className={`${box} p-6`}>
          <p className="text-xs uppercase tracking-widest text-[#A17B3D]">
            {label}
          </p>
          <p className="mt-3 text-3xl font-semibold text-[#214C3D]">{value}</p>
        </div>
      ))}
    </div>
  );
};

/* ---------- Users ---------- */
const UsersTab = () => {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    return adminApi
      .getAdminUsers({ q: q || undefined, role: role || undefined })
      .then((d) => setUsers(d.users))
      .catch(() => setError("Could not load users"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [role]);

  const toggle = async (u) => {
    setError("");
    try {
      await adminApi.setUserStatusRequest(u._id, !u.isActive);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="mb-5 flex flex-wrap gap-3"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or email"
          className={`${input} w-64`}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className={input}
        >
          <option value="">All roles</option>
          <option value="seeker">Seekers</option>
          <option value="provider">Providers</option>
          <option value="admin">Admins</option>
        </select>
        <button className={smallBtn}>Search</button>
      </form>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {loading && <p>Loading...</p>}

      <div className="space-y-3">
        {users.map((u) => (
          <div
            key={u._id}
            className={`${box} flex flex-wrap items-center justify-between gap-3 p-4`}
          >
            <div>
              <p className="font-semibold text-[#214C3D]">{u.fullName}</p>
              <p className="text-sm text-[#77786F]">
                {u.email} · {u.phone} · {u.location}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge>{u.role}</Badge>
              <Badge tone={u.isActive ? "green" : "red"}>
                {u.isActive ? "Active" : "Suspended"}
              </Badge>
              {u.role !== "admin" && (
                <button onClick={() => toggle(u)} className={smallBtn}>
                  {u.isActive ? "Suspend" : "Activate"}
                </button>
              )}
            </div>
          </div>
        ))}
        {!loading && users.length === 0 && (
          <p className="text-[#77786F]">No users found.</p>
        )}
      </div>
    </div>
  );
};

/* ---------- Providers ---------- */
const ProvidersTab = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    adminApi
      .getAdminProviders()
      .then((d) => setProviders(d.providers))
      .catch(() => setError("Could not load providers"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const verify = async (id, status) => {
    setError("");
    try {
      await adminApi.setVerificationRequest(id, status);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const tone = {
    verified: "green",
    pending: "yellow",
    rejected: "red",
    unverified: "gray",
  };

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && <p>Loading...</p>}
      {providers.map((p) => (
        <div key={p._id} className={`${box} p-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#214C3D]">{p.user?.fullName}</p>
              <p className="text-sm text-[#77786F]">
                {p.user?.email} · {p.user?.phone}
              </p>
              <p className="mt-1 text-xs text-[#929188]">
                {p.experienceYears} yrs · ★ {p.averageRating?.toFixed(1)} (
                {p.totalReviews})
              </p>
            </div>
            <Badge tone={tone[p.verificationStatus]}>
              {p.verificationStatus}
            </Badge>
          </div>
          <p className="mt-3 line-clamp-2 text-sm text-[#77786F]">{p.bio}</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => verify(p._id, "verified")}
              className={smallBtn}
            >
              Verify
            </button>
            <button
              onClick={() => verify(p._id, "rejected")}
              className={smallBtn}
            >
              Reject
            </button>
            <button
              onClick={() => verify(p._id, "unverified")}
              className={smallBtn}
            >
              Reset
            </button>
          </div>
        </div>
      ))}
      {!loading && providers.length === 0 && (
        <p className="text-[#77786F]">No provider profiles yet.</p>
      )}
    </div>
  );
};

/* ---------- Categories ---------- */
const CategoriesTab = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", icon: "" });
  const [error, setError] = useState("");

  const load = () =>
    adminApi
      .getAdminCategories()
      .then((d) => setCategories(d.categories))
      .catch(() => setError("Could not load categories"));

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await adminApi.createCategoryRequest(form);
      setForm({ name: "", description: "", icon: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add category");
    }
  };

  const toggle = async (c) => {
    try {
      await adminApi.updateCategoryRequest(c._id, { isActive: !c.isActive });
      load();
    } catch {
      setError("Action failed");
    }
  };

  return (
    <div>
      <form onSubmit={add} className={`${box} mb-6 flex flex-wrap gap-3 p-4`}>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Category name"
          required
          className={input}
        />
        <input
          value={form.icon}
          onChange={(e) => setForm({ ...form, icon: e.target.value })}
          placeholder="Icon (emoji)"
          className={`${input} w-32`}
        />
        <input
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short description"
          className={`${input} min-w-[220px] flex-1`}
        />
        <button className="bg-[#214C3D] px-5 py-2.5 text-sm font-semibold text-white">
          Add category
        </button>
      </form>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <div className="space-y-3">
        {categories.map((c) => (
          <div
            key={c._id}
            className={`${box} flex flex-wrap items-center justify-between gap-3 p-4`}
          >
            <div>
              <p className="font-semibold text-[#214C3D]">
                {c.icon} {c.name}
              </p>
              <p className="text-sm text-[#77786F]">{c.description}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={c.isActive ? "green" : "red"}>
                {c.isActive ? "Active" : "Hidden"}
              </Badge>
              <button onClick={() => toggle(c)} className={smallBtn}>
                {c.isActive ? "Hide" : "Show"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- Bookings ---------- */
const BookingsTab = () => {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    adminApi
      .getAdminBookings({ status: status || undefined })
      .then((d) => setBookings(d.bookings))
      .catch(() => setError("Could not load bookings"))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className={`${input} mb-5`}
      >
        <option value="">All statuses</option>
        {[
          "pending",
          "accepted",
          "counter_offer",
          "in_progress",
          "completed",
          "declined",
          "cancelled",
          "disputed",
        ].map((s) => (
          <option key={s} value={s}>
            {s.replace("_", " ")}
          </option>
        ))}
      </select>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {loading && <p>Loading...</p>}

      <div className="space-y-3">
        {bookings.map((b) => (
          <div
            key={b._id}
            className={`${box} flex flex-wrap items-center justify-between gap-3 p-4`}
          >
            <div>
              <p className="font-semibold text-[#214C3D]">{b.service?.title}</p>
              <p className="text-sm text-[#77786F]">
                {b.customer?.fullName} → {b.provider?.fullName} ·{" "}
                {new Date(b.scheduledDate).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold">
                {formatCurrency(b.agreedPrice)}
              </span>
              <Badge>{b.status.replace("_", " ")}</Badge>
            </div>
          </div>
        ))}
        {!loading && bookings.length === 0 && (
          <p className="text-[#77786F]">No bookings found.</p>
        )}
      </div>
    </div>
  );
};

/* ---------- Page ---------- */
const AdminDashboard = () => {
  const [tab, setTab] = useState("Overview");

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
          ADMINISTRATION
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-[#214C3D]">
          Admin dashboard
        </h1>

        <div className="my-8 flex flex-wrap gap-2 border-b border-[#E4E0D7] pb-4">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-semibold transition ${
                tab === t
                  ? "bg-[#214C3D] text-white"
                  : "bg-white text-[#77786F] hover:text-[#214C3D]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "Overview" && <Overview />}
        {tab === "Users" && <UsersTab />}
        {tab === "Providers" && <ProvidersTab />}
        {tab === "Categories" && <CategoriesTab />}
        {tab === "Bookings" && <BookingsTab />}
      </div>
    </main>
  );
};

export default AdminDashboard;
