import { Link } from "react-router-dom";
import { formatCurrency, pricingLabel } from "../utils/formatCurrency";
import { ArrowUpRight, BriefcaseBusiness, MapPin } from "lucide-react";

const ServiceCard = ({ service }) => {
  const providerName = service.provider?.fullName || "Service provider";

  return (
    <Link
      to={`/services/${service._id}`}
      className="group block overflow-hidden border border-[#E4E0D7] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C9C3B5] hover:shadow-lg hover:shadow-[#214C3D]/5"
    >
      {/* Service image */}
      <div className="relative h-52 overflow-hidden bg-[#EEECE3]">
        {service.images?.length > 0 ? (
          <img
            src={service.images[0]}
            alt={service.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#EEECE3]">
            <BriefcaseBusiness
              size={34}
              strokeWidth={1.2}
              className="text-[#A17B3D]"
            />
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#77786F]">
              {service.category?.name || "Professional service"}
            </span>
          </div>
        )}

        {service.category?.name && (
          <span className="absolute bottom-4 left-4 border border-[#E4E0D7] bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#214C3D]">
            {service.category.name}
          </span>
        )}

        <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-white/70 bg-white/95 text-[#214C3D] opacity-0 transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight size={17} />
        </span>
      </div>

      {/* Service information */}
      <div className="p-5">
        <h3 className="line-clamp-1 text-lg font-semibold text-[#214C3D] transition-colors group-hover:text-[#A17B3D]">
          {service.title}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-[48px] text-sm leading-6 text-[#77786F]">
          {service.description}
        </p>

        {/* Provider */}
        <div className="mt-5 flex items-center gap-2 border-t border-[#EEEAE2] pt-4">
          {service.provider?.profileImage ? (
            <img
              src={service.provider.profileImage}
              alt={providerName}
              className="h-8 w-8 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF0E9] text-xs font-semibold text-[#214C3D]">
              {providerName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[#526458]">
              {providerName}
            </p>
            {service.providerReviews > 0 && (
              <p className="mt-0.5 text-[11px] font-medium text-[#A17B3D]">
                ★ {Number(service.providerRating).toFixed(1)} (
                {service.providerReviews})
              </p>
            )}

            {service.provider?.location && (
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[#929188]">
                <MapPin size={11} />
                {service.provider.location}
              </p>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-4 flex items-end justify-between border-t border-[#EEEAE2] pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-[#929188]">
              Starting from
            </p>

            <div className="mt-1 flex flex-wrap items-baseline gap-1">
              <span className="text-lg font-semibold text-[#214C3D]">
                {formatCurrency(service.price)}
              </span>

              <span className="text-xs text-[#77786F]">
                {pricingLabel[service.pricingType]}
              </span>
            </div>
          </div>

          <span className="text-xs font-semibold text-[#A17B3D] transition-colors group-hover:text-[#214C3D]">
            View details
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ServiceCard;
