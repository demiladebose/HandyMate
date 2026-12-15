import { useEffect, useState } from "react";
import * as adminApi from "../../services/adminApi";
import { formatCurrency } from "../../utils/formatCurrency";

const TABS = [
  "Overview",
  "Users",
  "Providers",
  "Categories",
  "Bookings",
  "Disputes",
];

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
    ["Open disputes", s.openDisputes ?? 0],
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

/* ---------- Disputes ---------- */
const DisputesTab = () => {
  const [disputes, setDisputes] = useState([]);
  const [status, setStatus] = useState("open");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await adminApi.getAdminDisputes({
        status,
      });

      setDisputes(data.disputes || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load disputes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const resolve = async (bookingId, resolution) => {
    const notes = window.prompt(
      `Add notes explaining why this dispute is being resolved as ${resolution}.`
    );

    if (notes === null) return;

    setBusyId(bookingId);
    setError("");

    try {
      await adminApi.resolveDisputeRequest(bookingId, {
        resolution,
        notes,
      });

      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not resolve dispute.");
    } finally {
      setBusyId("");
    }
  };

  const dismiss = async (bookingId) => {
    const notes = window.prompt("Explain why this dispute is being dismissed.");

    if (notes === null) return;

    setBusyId(bookingId);
    setError("");

    try {
      await adminApi.dismissDisputeRequest(bookingId, {
        notes,
      });

      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not dismiss dispute.");
    } finally {
      setBusyId("");
    }
  };

  const dateLabel = (date) =>
    date
      ? new Date(date).toLocaleString("en-NG", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Not available";

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#214C3D]">
            Booking disputes
          </h2>

          <p className="mt-1 text-sm text-[#77786F]">
            Review complaints and make decisions on disputed bookings.
          </p>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={input}
        >
          <option value="open">Open disputes</option>
          <option value="resolved">Resolved disputes</option>
          <option value="dismissed">Dismissed disputes</option>
          <option value="all">All disputes</option>
        </select>
      </div>

      {error && (
        <div className="mb-5 border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <p className="py-8 text-sm text-[#77786F]">Loading disputes...</p>
      )}

      {!loading && disputes.length === 0 && (
        <div className={`${box} px-6 py-14 text-center`}>
          <h3 className="font-semibold text-[#214C3D]">No disputes found</h3>

          <p className="mt-2 text-sm text-[#77786F]">
            There are no disputes in this category.
          </p>
        </div>
      )}

      {!loading && (
        <div className="space-y-5">
          {disputes.map((booking) => {
            const dispute = booking.dispute;
            const isBusy = busyId === booking._id;

            return (
              <article key={booking._id} className={`${box} overflow-hidden`}>
                <div className="flex flex-col justify-between gap-3 border-b border-[#EAE6DE] bg-[#FCFBF8] p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A17B3D]">
                      Disputed booking
                    </p>

                    <h3 className="mt-1 text-lg font-semibold text-[#214C3D]">
                      {booking.service?.title || "Service booking"}
                    </h3>

                    <p className="mt-1 text-xs text-[#929188]">
                      Submitted: {dateLabel(dispute?.raisedAt)}
                    </p>
                  </div>

                  <Badge
                    tone={
                      dispute?.status === "resolved"
                        ? "green"
                        : dispute?.status === "dismissed"
                        ? "gray"
                        : "yellow"
                    }
                  >
                    {dispute?.status || "open"}
                  </Badge>
                </div>

                <div className="space-y-5 p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#929188]">Customer</p>

                      <p className="mt-1 text-sm font-medium text-[#343D37]">
                        {booking.customer?.fullName || "Not available"}
                      </p>

                      <p className="text-xs text-[#77786F]">
                        {booking.customer?.email}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#929188]">Service provider</p>

                      <p className="mt-1 text-sm font-medium text-[#343D37]">
                        {booking.provider?.fullName || "Not available"}
                      </p>

                      <p className="text-xs text-[#77786F]">
                        {booking.provider?.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 border-y border-[#EAE6DE] py-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#929188]">Booking price</p>

                      <p className="mt-1 font-semibold text-[#214C3D]">
                        {formatCurrency(booking.agreedPrice)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#929188]">Raised by</p>

                      <p className="mt-1 text-sm font-medium text-[#343D37]">
                        {dispute?.raisedBy?.fullName || "Not available"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#A17B3D]">
                      Dispute reason
                    </p>

                    <p className="mt-2 text-sm font-medium leading-6 text-[#343D37]">
                      {dispute?.reason || "No reason provided"}
                    </p>
                  </div>

                  {dispute?.details && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#A17B3D]">
                        Additional details
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#62675F]">
                        {dispute.details}
                      </p>
                    </div>
                  )}

                  {dispute?.resolutionNotes && (
                    <div className="border-t border-[#EAE6DE] pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#A17B3D]">
                        Admin decision notes
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#62675F]">
                        {dispute.resolutionNotes}
                      </p>

                      <p className="mt-2 text-xs text-[#929188]">
                        Decision: {dispute.resolution || dispute.status}
                        {" · "}
                        {dateLabel(dispute.resolvedAt)}
                      </p>
                    </div>
                  )}

                  {dispute?.status === "open" && (
                    <div className="flex flex-wrap gap-3 border-t border-[#EAE6DE] pt-5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => resolve(booking._id, "completed")}
                        className="bg-[#214C3D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#183B2F] disabled:opacity-50"
                      >
                        Resolve as completed
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => resolve(booking._id, "cancelled")}
                        className="border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Resolve as cancelled
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => dismiss(booking._id)}
                        className="border border-[#DCD8CE] px-4 py-2.5 text-sm font-semibold text-[#77786F] transition hover:bg-[#F8F7F3] disabled:opacity-50"
                      >
                        Dismiss dispute
                      </button>

                      {isBusy && (
                        <span className="self-center text-xs text-[#77786F]">
                          Processing...
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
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
        {tab === "Disputes" && <DisputesTab />}
      </div>
    </main>
  );
};

export default AdminDashboard;
