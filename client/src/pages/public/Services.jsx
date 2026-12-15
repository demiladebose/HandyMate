import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import ServiceCard from "../../services/ServiceCard";
import {
  getServicesRequest,
  getCategoriesRequest,
} from "../../services/serviceService";

const SORTS = [
  ["newest", "Newest"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["rating", "Best rated"],
];

const input =
  "w-full rounded-xl border border-[#E4E0D7] bg-white px-4 py-2.5 text-sm text-[#333D35] outline-none focus:border-[#214C3D]";

const Services = () => {
  const [params, setParams] = useSearchParams();

  const q = params.get("q") || "";
  const city = params.get("city") || "";
  const category = params.get("category") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const sort = params.get("sort") || "newest";
  const page = Number(params.get("page")) || 1;

  const [draft, setDraft] = useState({ q, city, minPrice, maxPrice });
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Update the URL; empty values are removed, and page resets unless set
  const update = (patch) => {
    const next = new URLSearchParams(params);
    const merged = { page: "", ...patch };
    Object.entries(merged).forEach(([k, v]) => {
      if (
        v === "" ||
        v === null ||
        v === undefined ||
        (k === "page" && String(v) === "1")
      ) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    setParams(next);
  };

  useEffect(() => {
    getCategoriesRequest()
      .then((d) => setCategories(d.categories))
      .catch(() => {});
  }, []);

  // Keep the inputs in sync when the URL changes (back button, clear)
  useEffect(() => {
    setDraft({ q, city, minPrice, maxPrice });
  }, [q, city, minPrice, maxPrice]);

  useEffect(() => {
    setLoading(true);
    setError("");
    getServicesRequest({
      q: q || undefined,
      city: city || undefined,
      category: category || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sort,
      page,
      limit: 9,
    })
      .then((d) => {
        setServices(d.services);
        setTotalPages(d.totalPages);
        setTotal(d.total);
      })
      .catch(() => setError("Could not load services. Please try again."))
      .finally(() => setLoading(false));
  }, [q, city, category, minPrice, maxPrice, sort, page]);

  const applyFilters = (e) => {
    e.preventDefault();
    update({
      q: draft.q.trim(),
      city: draft.city.trim(),
      minPrice: draft.minPrice,
      maxPrice: draft.maxPrice,
    });
  };

  const clearAll = () => setParams(new URLSearchParams());

  const hasFilters = q || city || category || minPrice || maxPrice;

  const chip = (active) =>
    `px-4 py-1.5 text-sm font-medium transition ${
      active
        ? "bg-[#214C3D] text-white"
        : "border border-[#E4E0D7] bg-white text-[#77786F] hover:text-[#214C3D]"
    }`;

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
          EXPLORE
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-[#214C3D]">
          Browse services
        </h1>

        {/* Filters */}
        <form
          onSubmit={applyFilters}
          className="mt-8 grid gap-3 border border-[#E7E3D9] bg-white p-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]"
        >
          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A5A69F]"
            />
            <input
              value={draft.q}
              onChange={(e) => setDraft({ ...draft, q: e.target.value })}
              placeholder="What do you need help with?"
              className={`${input} pl-10`}
            />
          </div>
          <input
            value={draft.city}
            onChange={(e) => setDraft({ ...draft, city: e.target.value })}
            placeholder="City"
            className={input}
          />
          <input
            type="number"
            min="0"
            value={draft.minPrice}
            onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })}
            placeholder="Min ₦"
            className={input}
          />
          <input
            type="number"
            min="0"
            value={draft.maxPrice}
            onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
            placeholder="Max ₦"
            className={input}
          />
          <button
            type="submit"
            className="bg-[#214C3D] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#183C30]"
          >
            Search
          </button>
        </form>

        {/* Categories + sort */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              className={chip(category === "")}
              onClick={() => update({ category: "" })}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                className={chip(category === c._id)}
                onClick={() => update({ category: c._id })}
              >
                {c.icon} {c.name}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={(e) =>
              update({
                sort: e.target.value === "newest" ? "" : e.target.value,
              })
            }
            className="rounded-xl border border-[#E4E0D7] bg-white px-4 py-2 text-sm text-[#333D35] outline-none"
            aria-label="Sort services"
          >
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Result summary */}
        <div className="mt-6 flex items-center gap-4 text-sm text-[#77786F]">
          {!loading && !error && (
            <span>
              {total} service{total === 1 ? "" : "s"} found
            </span>
          )}
          {hasFilters && (
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-1 font-semibold text-[#214C3D]"
            >
              <X size={14} /> Clear filters
            </button>
          )}
        </div>

        {loading && <p className="mt-8 text-[#77786F]">Loading...</p>}
        {error && <p className="mt-8 text-red-600">{error}</p>}

        {!loading && !error && services.length === 0 && (
          <div className="mt-8 border border-[#E7E3D9] bg-white p-10 text-center">
            <p className="font-semibold text-[#214C3D]">
              No services match your search
            </p>
            <p className="mt-2 text-sm text-[#77786F]">
              Try a different keyword, a wider price range, or clear the
              filters.
            </p>
          </div>
        )}

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s._id} service={s} />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              disabled={page === 1}
              onClick={() => update({ page: String(page - 1) })}
              className="border border-[#E4E0D7] bg-white px-5 py-2 text-sm font-medium text-[#214C3D] disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-[#77786F]">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => update({ page: String(page + 1) })}
              className="border border-[#E4E0D7] bg-white px-5 py-2 text-sm font-medium text-[#214C3D] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

export default Services;
