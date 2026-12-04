import { useEffect, useState } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  CalendarDays,
  UserRound,
} from "lucide-react";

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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const { booking } = await createBookingRequest({
        service: id,
        description: form.description,
        location: {
          address: form.address,
          city: form.city,
          area: form.area,
        },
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

  if (error) {
    return (
      <main className="min-h-screen bg-[#F7F5EF] px-5 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-semibold text-[#214C3D]">
            Service unavailable
          </h2>
          <p className="mt-3 text-sm text-[#77786F]">{error}</p>
          <Link
            to="/services"
            className="mt-6 inline-block bg-[#214C3D] px-6 py-3 text-sm font-semibold text-white"
          >
            Browse services
          </Link>
        </div>
      </main>
    );
  }

  if (!service) {
    return (
      <main className="min-h-screen bg-[#F7F5EF] px-5 py-20">
        <p className="text-center text-sm text-[#77786F]">
          Loading service details...
        </p>
      </main>
    );
  }

  const isOwner =
    user &&
    (service.provider?._id === user.id || service.provider?._id === user._id);

  const today = new Date().toISOString().split("T")[0];

  const inputClass =
    "w-full border border-[#E4E0D7] bg-white px-4 py-3 text-sm text-[#333D35] outline-none transition focus:border-[#214C3D]";

  const labelClass = "mb-2 block text-sm font-medium text-[#4C554D]";

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        {/* Back navigation */}
        <Link
          to="/services"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#77786F] transition hover:text-[#214C3D]"
        >
          <ArrowLeft size={17} />
          Back to services
        </Link>

        {/* Page heading */}
        <div className="mb-9 border-b border-[#E4E0D7] pb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
            SERVICE INFORMATION
          </p>

          <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight text-[#214C3D] sm:text-4xl">
            {service.title}
          </h1>

          <p className="mt-3 text-sm text-[#77786F]">
            Review the service details and make a booking with the provider.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_0.85fr]">
          {/* Main service information */}
          <section className="border border-[#E7E3D9] bg-white p-6 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEAE1] pb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
                  SERVICE CATEGORY
                </p>

                <p className="mt-2 text-sm font-medium text-[#214C3D]">
                  {service.category?.icon} {service.category?.name || "General"}
                </p>
              </div>

              <span className="border border-[#DCE6DD] bg-[#F2F6F1] px-3 py-1.5 text-xs font-medium text-[#214C3D]">
                Available service
              </span>
            </div>

            {/* Price */}
            <div className="py-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
                SERVICE PRICE
              </p>

              <div className="mt-3 flex flex-wrap items-baseline gap-2">
                <h2 className="text-3xl font-semibold text-[#214C3D]">
                  {formatCurrency(service.price)}
                </h2>

                <span className="text-sm text-[#77786F]">
                  {pricingLabel[service.pricingType]}
                </span>
              </div>

              {service.estimatedDuration > 0 && (
                <p className="mt-4 flex items-center gap-2 text-sm text-[#77786F]">
                  <Clock size={16} />
                  Estimated duration: {service.estimatedDuration} hour(s)
                </p>
              )}
            </div>

            <div className="border-t border-[#EEEAE1] pt-7">
              <h2 className="text-lg font-semibold text-[#214C3D]">
                About this service
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#77786F]">
                {service.description}
              </p>
            </div>

            {/* Service Provider */}
            <div className="mt-8 border-t border-[#EEEAE1] pt-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
                SERVICE PROVIDER
              </p>

              <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#EAF0E9] text-xl font-semibold text-[#214C3D]">
                    {service.provider?.fullName?.charAt(0)?.toUpperCase() ||
                      "P"}
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#214C3D]">
                      {service.provider?.fullName || "Service Provider"}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-sm text-[#77786F]">
                      <MapPin size={14} />
                      {service.provider?.location || "Location not specified"}
                    </p>

                    <p className="mt-1 text-xs text-[#A17B3D]">
                      Offering services on HandyMate
                    </p>
                  </div>
                </div>

                {service.provider?._id && (
                  <Link
                    to={`/providers/${service.provider._id}`}
                    className="inline-flex items-center justify-center gap-2 border border-[#214C3D] px-5 py-3 text-sm font-semibold text-[#214C3D] transition hover:bg-[#214C3D] hover:text-white"
                  >
                    View provider profile
                    <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>
          </section>

          {/* Booking section */}
          <aside className="border border-[#E7E3D9] bg-white p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              MAKE A BOOKING
            </p>

            <h2 className="mt-3 text-xl font-semibold text-[#214C3D]">
              Interested in this service?
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#77786F]">
              Send a booking request to the provider with your preferred date,
              time and service requirements.
            </p>

            <div className="my-6 border-t border-[#EEEAE1]" />

            {!user && (
              <div>
                <p className="text-sm text-[#77786F]">
                  Log in to your HandyMate account to request this service.
                </p>

                <Link
                  to="/login"
                  state={{ from: location }}
                  className="mt-6 block bg-[#214C3D] px-5 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#183C30]"
                >
                  Log in to book
                </Link>
              </div>
            )}

            {user && isOwner && (
              <div className="bg-[#F7F5EF] p-4">
                <p className="text-sm font-semibold text-[#214C3D]">
                  Your service listing
                </p>
                <p className="mt-2 text-sm leading-6 text-[#77786F]">
                  You are the provider of this service. Customers can book this
                  listing from their accounts.
                </p>
              </div>
            )}

            {user && !isOwner && !showForm && (
              <div>
                <div className="mb-5 flex items-center gap-3 text-sm text-[#77786F]">
                  <CalendarDays size={18} />
                  Choose your preferred booking date.
                </div>

                <button
                  onClick={() => setShowForm(true)}
                  className="w-full bg-[#214C3D] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183C30]"
                >
                  Book this service
                </button>
              </div>
            )}

            {user && !isOwner && showForm && (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="text-lg font-semibold text-[#214C3D]">
                    Booking details
                  </h3>
                  <p className="mt-1 text-sm text-[#77786F]">
                    Provide the information needed by your service provider.
                  </p>
                </div>

                {formError && (
                  <p className="border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                    {formError}
                  </p>
                )}

                <div>
                  <label className={labelClass}>What do you need done?</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                    required
                    placeholder="Describe what you need help with..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Address</label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    placeholder="Enter your address"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                    placeholder="Enter your city"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Area (optional)</label>
                  <input
                    name="area"
                    value={form.area}
                    onChange={handleChange}
                    placeholder="Enter your area"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Preferred date</label>
                  <input
                    type="date"
                    name="scheduledDate"
                    min={today}
                    value={form.scheduledDate}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Preferred time (optional)
                  </label>
                  <input
                    type="time"
                    name="scheduledTime"
                    value={form.scheduledTime}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#214C3D] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183C30] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Sending request..." : "Send booking request"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full border border-[#E4E0D7] px-5 py-3 text-sm font-medium text-[#77786F] transition hover:border-[#214C3D] hover:text-[#214C3D]"
                >
                  Cancel
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
};

export default ServiceDetails;
