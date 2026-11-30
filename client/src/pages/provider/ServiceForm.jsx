import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getCategoriesRequest,
  getMyServicesRequest,
  createServiceRequest,
  updateServiceRequest,
} from "../../services/serviceService";

const ServiceForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    category: "",
    title: "",
    description: "",
    price: "",
    pricingType: "fixed",
    estimatedDuration: "",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { categories } = await getCategoriesRequest();
        setCategories(categories);

        if (isEdit) {
          const { services } = await getMyServicesRequest();
          const s = services.find((x) => x._id === id);
          if (!s) {
            setError("Service not found");
          } else {
            setForm({
              category: s.category?._id || "",
              title: s.title,
              description: s.description,
              price: s.price,
              pricingType: s.pricingType,
              estimatedDuration: s.estimatedDuration || "",
            });
          }
        }
      } catch {
        setError("Could not load the form");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isEdit) await updateServiceRequest(id, form);
      else await createServiceRequest(form);
      navigate("/provider/services", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="p-8 text-center">Loading...</p>;

  const inputClass =
    "w-full mb-4 rounded-lg border border-gray-300 p-2 focus:outline-brand-light";

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-6 text-2xl font-bold text-brand">
          {isEdit ? "Edit service" : "New service"}
        </h1>

        {error && (
          <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <label className="mb-1 block text-sm">Category</label>
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
          className={inputClass}
        >
          <option value="">Select a category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>

        <label className="mb-1 block text-sm">Title</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          maxLength={100}
          required
          className={inputClass}
        />

        <label className="mb-1 block text-sm">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          maxLength={1500}
          required
          className={inputClass}
        />

        <label className="mb-1 block text-sm">Price (₦)</label>
        <input
          type="number"
          name="price"
          min="0"
          value={form.price}
          onChange={handleChange}
          required
          className={inputClass}
        />

        <label className="mb-1 block text-sm">Pricing type</label>
        <select
          name="pricingType"
          value={form.pricingType}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="fixed">Fixed price</option>
          <option value="hourly">Per hour</option>
          <option value="per_item">Per item</option>
          <option value="negotiable">Negotiable</option>
        </select>

        <label className="mb-1 block text-sm">
          Estimated duration (hours, optional)
        </label>
        <input
          type="number"
          name="estimatedDuration"
          min="0"
          step="0.5"
          value={form.estimatedDuration}
          onChange={handleChange}
          className="mb-6 w-full rounded-lg border border-gray-300 p-2 focus:outline-brand-light"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-light disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : isEdit
            ? "Save changes"
            : "Create service"}
        </button>
      </form>
    </div>
  );
};

export default ServiceForm;
