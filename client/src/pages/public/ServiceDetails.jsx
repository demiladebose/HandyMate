import { useEffect, useState } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { getServiceRequest } from "../../services/serviceService";
import { createBookingRequest } from "../../services/bookingApi";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency, pricingLabel } from "../../utils/formatCurrency";

const ServiceDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [service, setService] = useState(null);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({
    description: "",
    address: "",
    city: "",
    area: "",
    scheduledDate: "",
    scheduledTime: "",
  });

  useEffect(() => {
    getServiceRequest(id)
      .then((d) => setService(d.service))
      .catch(() => setError("Service not found"));
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const { booking } = await createBookingRequest({
        service: id,
        description: form.description,
        location: { address: form.address, city: form.city, area: form.area },
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
      });
      navigate(`/bookings/${booking._id}`);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (error) return <p className="p-8 text-center">{error}</p>;
  if (!service) return <p className="p-8 text-center">Loading...</p>;

  const isOwner = user && service.provider?._id === user.id;
  const today = new Date().toISOString().split("T")[0];
  const inputClass =
    "w-full mb-4 rounded-lg border border-gray-300 p-2 focus:outline-brand-light";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm text-gray-500">
          {service.category?.icon} {service.category?.name}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-brand">{service.title}</h1>
        <p className="mt-1 text-sm text-gray-500">
          by {service.provider?.fullName} · {service.provider?.location}
        </p>

        <p className="mt-4 text-2xl font-bold">
          {formatCurrency(service.price)}
          <span className="text-base font-normal text-gray-500">
            {pricingLabel[service.pricingType]}
          </span>
        </p>
        {service.estimatedDuration > 0 && (
          <p className="text-sm text-gray-500">
            Estimated time: {service.estimatedDuration} hour(s)
          </p>
        )}

        <h2 className="mt-6 font-semibold text-brand">Description</h2>
        <p className="mt-1 text-gray-700">{service.description}</p>

        {!user && (
          <Link
            to="/login"
            state={{ from: location }}
            className="mt-8 block rounded-lg bg-brand py-3 text-center font-semibold text-white"
          >
            Log in to book
          </Link>
        )}

        {user && isOwner && (
          <p className="mt-8 rounded bg-surface p-3 text-center text-sm text-gray-600">
            This is your own listing.
          </p>
        )}

        {user && !isOwner && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="mt-8 w-full rounded-lg bg-brand py-3 font-semibold text-white hover:bg-brand-light"
          >
            Book this service
          </button>
        )}

        {user && !isOwner && showForm && (
          <form onSubmit={handleSubmit} className="mt-8 border-t pt-6">
            <h2 className="mb-4 font-semibold text-brand">Booking details</h2>

            {formError && (
              <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">
                {formError}
              </p>
            )}

            <label className="mb-1 block text-sm">What do you need done?</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
              required
              className={inputClass}
            />

            <label className="mb-1 block text-sm">Address</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <label className="mb-1 block text-sm">City</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <label className="mb-1 block text-sm">Area (optional)</label>
            <input
              name="area"
              value={form.area}
              onChange={handleChange}
              className={inputClass}
            />

            <label className="mb-1 block text-sm">Date</label>
            <input
              type="date"
              name="scheduledDate"
              min={today}
              value={form.scheduledDate}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <label className="mb-1 block text-sm">Time (optional)</label>
            <input
              type="time"
              name="scheduledTime"
              value={form.scheduledTime}
              onChange={handleChange}
              className="mb-6 w-full rounded-lg border border-gray-300 p-2 focus:outline-brand-light"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-brand py-3 font-semibold text-white hover:bg-brand-light disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Send booking request"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ServiceDetails;
