import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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

  const load = () =>
    getMyServicesRequest()
      .then((d) => setServices(d.services))
      .catch(() => setError("Could not load your services"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const toggle = async (s) => {
    try {
      await toggleServiceStatusRequest(s._id, !s.isActive);
      load();
    } catch {
      setError("Could not update status");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      await deleteServiceRequest(id);
      load();
    } catch {
      setError("Could not delete service");
    }
  };

  if (loading) return <p className="p-8 text-center">Loading...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">My services</h1>
        <Link
          to="/provider/services/new"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"
        >
          + New service
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}
      {services.length === 0 && (
        <p className="text-gray-500">You have no services yet.</p>
      )}

      <div className="space-y-4">
        {services.map((s) => (
          <div key={s._id} className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500">
                  {s.category?.icon} {s.category?.name}
                </p>
                <h3 className="font-semibold text-brand">{s.title}</h3>
                <p className="mt-1 text-sm">
                  {formatCurrency(s.price)}
                  {pricingLabel[s.pricingType]}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  s.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {s.isActive ? "Active" : "Paused"}
              </span>
            </div>
            <div className="mt-4 flex gap-3 text-sm">
              <Link
                to={`/provider/services/${s._id}/edit`}
                className="font-semibold text-brand"
              >
                Edit
              </Link>
              <button
                onClick={() => toggle(s)}
                className="font-semibold text-gray-600"
              >
                {s.isActive ? "Pause" : "Activate"}
              </button>
              <button
                onClick={() => remove(s._id)}
                className="font-semibold text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyServices;
