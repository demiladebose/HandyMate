
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ServiceCard from "../../services/ServiceCard";
import {
  getServicesRequest,
  getCategoriesRequest,
} from "../../services/serviceService";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CarFront,
  ChefHat,
  Flower2,
  House,
  Scissors,
  Sparkles,
  Wrench,
  LayoutGrid,
} from "lucide-react";

const categoryIcons = {
  cleaning: Sparkles,
  housekeeping: House,
  plumbing: Wrench,
  repairs: Wrench,
  gardening: Flower2,
  cooking: ChefHat,
  driving: CarFront,
  beauty: Scissors,
  salon: Scissors,
  default: BriefcaseBusiness,
};

const getCategoryIcon = (name) => {
  const key = String(name || "").toLowerCase().trim();
  return categoryIcons[key] || categoryIcons.default;
};

const Services = () => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategoriesRequest()
      .then((d) => setCategories(d.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");

    getServicesRequest({
      category: category || undefined,
      page,
      limit: 9,
    })
      .then((d) => {
        setServices(d.services);
        setTotalPages(d.totalPages);
      })
      .catch(() => setError("Could not load services. Please try again."))
      .finally(() => setLoading(false));
  }, [category, page]);

  const pickCategory = (id) => {
    setCategory(id);
    setPage(1);
  };

  const categoryButton = (active) =>
    `inline-flex items-center gap-2 border px-4 py-2.5 text-sm font-medium transition ${
      active
        ? "border-[#214C3D] bg-[#214C3D] text-white"
        : "border-[#E4E0D7] bg-white text-[#62665E] hover:border-[#214C3D] hover:text-[#214C3D]"
    }`;

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page introduction */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A17B3D]">
            HANDYMATE MARKETPLACE
          </p>

          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-[#214C3D] sm:text-4xl">
                Find the right help.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#77786F]">
                Explore reliable services from skilled professionals.
                Find the help you need for everyday tasks.
              </p>
            </div>

            <p className="text-sm text-[#77786F]">
              {services.length} {services.length === 1 ? "service" : "services"} displayed
            </p>
          </div>
        </div>

        {/* Category filters */}
        <section className="mb-9 border-y border-[#E4E0D7] py-5">
          <div className="mb-4 flex items-center gap-2">
            <LayoutGrid size={16} className="text-[#A17B3D]" />
            <h2 className="text-sm font-semibold text-[#214C3D]">
              Browse by category
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className={categoryButton(category === "")}
              onClick={() => pickCategory("")}
            >
              <LayoutGrid size={16} />
              All services
            </button>

            {categories.map((c) => {
              const Icon = getCategoryIcon(c.name);

              return (
                <button
                  key={c._id}
                  className={categoryButton(category === c._id)}
                  onClick={() => pickCategory(c._id)}
                >
                  <Icon size={16} />
                  {c.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Services heading */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#214C3D]">
            {category
              ? categories.find((c) => c._id === category)?.name || "Services"
              : "Available services"}
          </h2>

          <span className="text-xs text-[#77786F]">
            Page {page} of {totalPages}
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse border border-[#E4E0D7] bg-white"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="border border-red-200 bg-white px-6 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => setPage((current) => current)}
              className="mt-4 text-sm font-semibold text-[#214C3D] underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && services.length === 0 && (
          <div className="border border-[#E4E0D7] bg-white px-6 py-16 text-center">
            <BriefcaseBusiness
              size={32}
              strokeWidth={1.4}
              className="mx-auto text-[#A17B3D]"
            />
            <h3 className="mt-4 text-lg font-semibold text-[#214C3D]">
              No services found
            </h3>
            <p className="mt-2 text-sm text-[#77786F]">
              There are currently no services in this category.
            </p>
            <button
              onClick={() => pickCategory("")}
              className="mt-5 text-sm font-semibold text-[#214C3D] underline"
            >
              View all services
            </button>
          </div>
        )}

        {/* Service cards */}
        {!loading && !error && services.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <ServiceCard key={s._id} service={s} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-5 border-t border-[#E4E0D7] pt-7">
            <button
              disabled={page === 1}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-2 border border-[#E4E0D7] bg-white px-4 py-2.5 text-sm text-[#214C3D] transition hover:border-[#214C3D] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={15} />
              Previous
            </button>

            <span className="text-sm text-[#77786F]">
              <span className="font-semibold text-[#214C3D]">{page}</span>
              {" "}of{" "}
              {totalPages}
            </span>

            <button
              disabled={page === totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-2 border border-[#214C3D] bg-[#214C3D] px-4 py-2.5 text-sm text-white transition hover:bg-[#183A2F] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ArrowRight size={15} />
            </button>
          </div>
        )}

      </div>
    </main>
  );
};

export default Services;
