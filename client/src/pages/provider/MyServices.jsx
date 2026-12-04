import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Pencil,
  Pause,
  Play,
  Trash2,
  BriefcaseBusiness,
  Clock,
  ArrowRight,
} from "lucide-react";

import {
  getMyServicesRequest,
  toggleServiceStatusRequest,
  deleteServiceRequest,
} from "../../services/serviceService";

import { formatCurrency, pricingLabel } from "../../utils/formatCurrency";

const MyServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = () => {
    setError("");

    return getMyServicesRequest()
      .then((d) => setServices(d.services || []))
      .catch(() => setError("Could not load your services. Please try again."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (service) => {
    setUpdatingId(service._id);
    setError("");

    try {
      await toggleServiceStatusRequest(service._id, !service.isActive);

      await load();
    } catch {
      setError("Could not update service status. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      await deleteServiceRequest(id);
      await load();
    } catch {
      setError("Could not delete this service. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = services.filter((s) => s.isActive).length;
  const pausedCount = services.length - activeCount;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F5EF] px-5 py-20">
        <p className="text-center text-sm text-[#77786F]">
          Loading your services...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E4E0D7] pb-9 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
              PROVIDER WORKSPACE
            </p>

            <h1 className="mt-3 text-3xl font-semibold text-[#214C3D] sm:text-4xl">
              My Services
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[#77786F]">
              Manage the services you offer, update your listings and control
              which services are available to customers.
            </p>
          </div>

          <Link
            to="/provider/services/new"
            className="inline-flex items-center justify-center gap-2 self-start bg-[#214C3D] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183C30] sm:self-center"
          >
            <Plus size={18} />
            Add new service
          </Link>
        </div>

        {/* Service overview */}
        <section className="grid gap-4 py-8 sm:grid-cols-3">
          <div className="border border-[#E7E3D9] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              TOTAL SERVICES
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-[#214C3D]">
              {services.length}
            </h2>
            <p className="mt-2 text-sm text-[#77786F]">
              Services listed on HandyMate
            </p>
          </div>

          <div className="border border-[#E7E3D9] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              ACTIVE SERVICES
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-[#214C3D]">
              {activeCount}
            </h2>
            <p className="mt-2 text-sm text-[#77786F]">
              Currently available to customers
            </p>
          </div>

          <div className="border border-[#E7E3D9] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              PAUSED SERVICES
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-[#214C3D]">
              {pausedCount}
            </h2>
            <p className="mt-2 text-sm text-[#77786F]">
              Temporarily unavailable listings
            </p>
          </div>
        </section>

        {/* Services list heading */}
        <section className="pb-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
                YOUR LISTINGS
              </p>

              <h2 className="mt-2 text-2xl font-semibold text-[#214C3D]">
                All services
              </h2>
            </div>

            <span className="text-sm text-[#77786F]">
              {services.length} {services.length === 1 ? "service" : "services"}
            </span>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-5 flex flex-col justify-between gap-3 border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={load}
                className="self-start text-sm font-semibold text-red-700 underline sm:self-center"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty state */}
          {services.length === 0 && !error && (
            <div className="border border-[#E7E3D9] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#F2F5F0] text-[#214C3D]">
                <BriefcaseBusiness size={25} strokeWidth={1.6} />
              </div>

              <h3 className="mt-5 text-xl font-semibold text-[#214C3D]">
                No services listed yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-[#77786F]">
                You haven't added any services to your provider profile. Create
                your first listing to start receiving customer requests.
              </p>

              <Link
                to="/provider/services/new"
                className="mt-7 inline-flex items-center gap-2 bg-[#214C3D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#183C30]"
              >
                <Plus size={17} />
                Create your first service
              </Link>
            </div>
          )}

          {/* Service cards */}
          <div className="space-y-4">
            {services.map((s) => (
              <article
                key={s._id}
                className="border border-[#E7E3D9] bg-white p-5 transition hover:border-[#B6C7B9] sm:p-7"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                  {/* Service information */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
                        {s.category?.icon} {s.category?.name || "General"}
                      </p>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium ${
                          s.isActive
                            ? "bg-[#EDF4ED] text-[#356344]"
                            : "bg-[#F0EFEB] text-[#77786F]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            s.isActive ? "bg-[#4A875B]" : "bg-[#99958A]"
                          }`}
                        />
                        {s.isActive ? "Active" : "Paused"}
                      </span>
                    </div>

                    <h3 className="mt-4 break-words text-xl font-semibold text-[#214C3D]">
                      {s.title}
                    </h3>

                    {s.description && (
                      <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-7 text-[#77786F]">
                        {s.description}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <div>
                        <p className="text-xs text-[#99958A]">Service price</p>
                        <p className="mt-1 font-semibold text-[#214C3D]">
                          {formatCurrency(s.price)}
                          <span className="ml-1 text-xs font-normal text-[#77786F]">
                            {pricingLabel[s.pricingType]}
                          </span>
                        </p>
                      </div>

                      {s.estimatedDuration > 0 && (
                        <div>
                          <p className="text-xs text-[#99958A]">
                            Estimated duration
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#4C554D]">
                            <Clock size={14} />
                            {s.estimatedDuration} hour(s)
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#EEEAE1] pt-4 sm:border-0 sm:pt-0">
                    <Link
                      to={`/provider/services/${s._id}/edit`}
                      className="inline-flex items-center gap-2 border border-[#E4E0D7] px-3.5 py-2.5 text-sm font-medium text-[#214C3D] transition hover:border-[#214C3D] hover:bg-[#F7F5EF]"
                    >
                      <Pencil size={15} />
                      Edit
                    </Link>

                    <button
                      onClick={() => toggle(s)}
                      disabled={updatingId === s._id || deletingId === s._id}
                      className="inline-flex items-center gap-2 border border-[#E4E0D7] px-3.5 py-2.5 text-sm font-medium text-[#4C554D] transition hover:border-[#214C3D] hover:bg-[#F7F5EF] disabled:opacity-50"
                    >
                      {s.isActive ? <Pause size={15} /> : <Play size={15} />}
                      {updatingId === s._id
                        ? "Updating..."
                        : s.isActive
                        ? "Pause"
                        : "Activate"}
                    </button>

                    <button
                      onClick={() => remove(s._id)}
                      disabled={deletingId === s._id || updatingId === s._id}
                      className="inline-flex items-center gap-2 border border-[#F0DADA] px-3.5 py-2.5 text-sm font-medium text-[#B34B45] transition hover:bg-[#FFF5F4] disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                      {deletingId === s._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>

                {/* View listing */}
                <div className="mt-5 border-t border-[#EEEAE1] pt-4">
                  <Link
                    to={`/services/${s._id}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#214C3D] transition hover:text-[#A17B3D]"
                  >
                    View public listing
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default MyServices;
