import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getServiceRequest } from "../../services/serviceService";
import { formatCurrency, pricingLabel } from "../../utils/formatCurrency";

const ServiceDetails = () => {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getServiceRequest(id)
      .then((d) => setService(d.service))
      .catch(() => setError("Service not found"));
  }, [id]);

  if (error) return <p className="p-8 text-center">{error}</p>;
  if (!service) return <p className="p-8 text-center">Loading...</p>;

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

        <button
          disabled
          className="mt-8 w-full rounded-lg bg-brand py-3 font-semibold text-white opacity-60"
        >
          Booking coming soon
        </button>
      </div>
    </div>
  );
};

export default ServiceDetails;
