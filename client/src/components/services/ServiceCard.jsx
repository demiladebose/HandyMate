import { Link } from "react-router-dom";
import { formatCurrency, pricingLabel } from "../../utils/formatCurrency";

const ServiceCard = ({ service }) => (
  <Link
    to={`/services/${service._id}`}
    className="block rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
  >
    <p className="text-sm text-gray-500">
      {service.category?.icon} {service.category?.name}
    </p>
    <h3 className="mt-1 font-semibold text-brand">{service.title}</h3>
    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
      {service.description}
    </p>
    <div className="mt-4 flex items-center justify-between">
      <span className="font-bold">
        {formatCurrency(service.price)}
        <span className="text-sm font-normal text-gray-500">
          {pricingLabel[service.pricingType]}
        </span>
      </span>
      <span className="text-xs text-gray-500">
        {service.provider?.fullName}
      </span>
    </div>
  </Link>
);

export default ServiceCard;
