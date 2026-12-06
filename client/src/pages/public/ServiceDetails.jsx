import { useEffect, useState } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  CalendarDays,
  BriefcaseBusiness,
  Image as ImageIcon,
  LoaderCircle,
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
  const [loading, setLoading] = useState(true);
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
    let isMounted = true;

    const loadService = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getServiceRequest(id);

        if (isMounted) {
          setService(data.service);
        }
      } catch {
        if (isMounted) {
          setError("We couldn't find this service. It may have been removed.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadService();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Get today's date using the browser's local timezone.
  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getToday();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.description.trim()) {
      setFormError("Please describe the service you need.");
      return;
    }

    if (!form.address.trim() || !form.city.trim()) {
      setFormError("Please provide your address and city.");
      return;
    }

    if (!form.scheduledDate) {
      setFormError("Please select your preferred booking date.");
      return;
    }

    if (form.scheduledDate < today) {
      setFormError("Your booking date cannot be in the past.");
      return;
    }

    setSubmitting(true);

    try {
      const { booking } = await createBookingRequest({
        service: id,
        description: form.description.trim(),
        location: {
          address: form.address.trim(),
          city: form.city.trim(),
          area: form.area.trim(),
        },
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
      });

      navigate(`/bookings/${booking._id}`);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "We couldn't send your booking request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5EF] px-5">
        <div className="text-center">
          <LoaderCircle
            size={30}
            className="mx-auto animate-spin text-[#214C3D]"
          />
          <p className="mt-4 text-sm text-[#77786F]">
            Loading service details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !service) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5EF] px-5 py-20">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#214C3D]/10 text-[#214C3D]">
            <BriefcaseBusiness size={28} />
          </div>

          <h2 className="mt-5 text-2xl font-semibold text-[#214C3D]">
            Service unavailable
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#77786F]">
            {error || "This service could not be found."}
          </p>

          <Link
            to="/services"
            className="mt-7 inline-flex items-center gap-2 bg-[#214C3D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#183C30]"
          >
            <ArrowLeft size={16} />
            Browse services
          </Link>
        </div>
      </main>
    );
  }

  const providerId =
    typeof service.provider === "object"
      ? service.provider?._id
      : service.provider;

  const currentUserId = user?._id || user?.id;

  const isOwner =
    Boolean(currentUserId) &&
    Boolean(providerId) &&
    String(providerId) === String(currentUserId);

  const inputClass =
    "w-full rounded-xl border border-[#E4E0D7] bg-white px-4 py-3 text-sm text-[#333D35] outline-none transition placeholder:text-[#A5A69F] focus:border-[#214C3D] focus:ring-2 focus:ring-[#214C3D]/10";

  const labelClass = "mb-2 block text-sm font-semibold text-[#4C554D]";

  const providerName =
    typeof service.provider === "object" ? service.provider?.fullName : null;

  const providerLocation =
    typeof service.provider === "object" ? service.provider?.location : null;

  const providerInitial = providerName?.charAt(0)?.toUpperCase() || "P";

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/services"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#77786F] transition hover:text-[#214C3D]"
        >
          <ArrowLeft size={17} />
          Back to services
        </Link>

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
          {/* Service information */}
          <section className="min-w-0 space-y-6">
            {/* Service images */}
            {service.images?.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {service.images.map((url, index) => (
                  <img
                    key={url}
                    src={url}
                    alt={`${service.title} photo ${index + 1}`}
                    loading="lazy"
                    className="h-56 w-full rounded-xl border border-[#E7E3D9] object-cover"
                  />
                ))}
              </div>
            ) : (
              <div className="flex h-52 flex-col items-center justify-center rounded-xl border border-[#E7E3D9] bg-white text-[#A5A69F]">
                <ImageIcon size={34} strokeWidth={1.4} />
                <p className="mt-3 text-sm">No service photos available</p>
              </div>
            )}

            <div className="border border-[#E7E3D9] bg-white p-6 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEAE1] pb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
                    SERVICE CATEGORY
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-[#214C3D]">
                    <BriefcaseBusiness size={16} />
                    {service.category?.name || "General"}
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
                    {pricingLabel[service.pricingType] ||
                      service.pricingType ||
                      ""}
                  </span>
                </div>

                {service.estimatedDuration > 0 && (
                  <p className="mt-4 flex items-center gap-2 text-sm text-[#77786F]">
                    <Clock size={16} />
                    Estimated duration: {service.estimatedDuration} hour(s)
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="border-t border-[#EEEAE1] pt-7">
                <h2 className="text-lg font-semibold text-[#214C3D]">
                  About this service
                </h2>

                <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#77786F]">
                  {service.description}
                </p>
              </div>

              {/* Provider information */}
              <div className="mt-8 border-t border-[#EEEAE1] pt-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
                  SERVICE PROVIDER
                </p>

                <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    {service.provider?.profileImage ? (
                      <img
                        src={service.provider.profileImage}
                        alt={providerName || "Provider"}
                        className="h-14 w-14 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF0E9] text-xl font-semibold text-[#214C3D]">
                        {providerInitial}
                      </div>
                    )}

                    <div>
                      <h3 className="font-semibold text-[#214C3D]">
                        {providerName || "Service Provider"}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-sm text-[#77786F]">
                        <MapPin size={14} />
                        {providerLocation || "Location not specified"}
                      </p>

                      <p className="mt-1 text-xs text-[#A17B3D]">
                        Offering services on HandyMate
                      </p>
                    </div>
                  </div>

                  {providerId && (
                    <Link
                      to={`/providers/${providerId}`}
                      className="inline-flex items-center justify-center gap-2 border border-[#214C3D] px-5 py-3 text-sm font-semibold text-[#214C3D] transition hover:bg-[#214C3D] hover:text-white"
                    >
                      View provider profile
                      <ArrowRight size={16} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Booking section */}
          <aside className="border border-[#E7E3D9] bg-white p-6 sm:p-7 lg:sticky lg:top-24">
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
              <div className="rounded-xl bg-[#F7F5EF] p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-[#214C3D]">
                  <UserRound size={17} />
                  Your service listing
                </p>

                <p className="mt-2 text-sm leading-6 text-[#77786F]">
                  You are the provider of this service. Other customers can book
                  this listing from their accounts.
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
                  type="button"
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
                  <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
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
                    className={`${inputClass} resize-none`}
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
                  className="flex w-full items-center justify-center gap-2 bg-[#214C3D] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183C30] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}

                  {submitting ? "Sending request..." : "Send booking request"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormError("");
                  }}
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
