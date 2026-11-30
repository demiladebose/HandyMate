import { useEffect, useState } from "react";
import ServiceCard from "../../components/services/ServiceCard";
import {
  getServicesRequest,
  getCategoriesRequest,
} from "../../services/serviceService";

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
    getServicesRequest({ category: category || undefined, page, limit: 9 })
      .then((d) => {
        setServices(d.services);
        setTotalPages(d.totalPages);
      })
      .catch(() => setError("Could not load services"))
      .finally(() => setLoading(false));
  }, [category, page]);

  const pickCategory = (id) => {
    setCategory(id);
    setPage(1);
  };

  const chip = (active) =>
    `rounded-full px-4 py-1.5 text-sm ${
      active ? "bg-brand text-white" : "bg-white text-gray-700 shadow-sm"
    }`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-brand">Browse services</h1>

      <div className="mb-8 flex flex-wrap gap-2">
        <button
          className={chip(category === "")}
          onClick={() => pickCategory("")}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            className={chip(category === c._id)}
            onClick={() => pickCategory(c._id)}
          >
            {c.icon} {c.name}
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && services.length === 0 && (
        <p className="text-gray-500">No services found.</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <ServiceCard key={s._id} service={s} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="rounded-lg bg-white px-4 py-2 shadow-sm disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="rounded-lg bg-white px-4 py-2 shadow-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Services;
