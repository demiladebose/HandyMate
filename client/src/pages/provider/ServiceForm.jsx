import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getCategoriesRequest,
  getMyServicesRequest,
  createServiceRequest,
  updateServiceRequest,
} from "../../services/serviceService";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Clock3,
  ImagePlus,
  IndianRupee,
  Save,
  X,
} from "lucide-react";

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
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [removedImages, setRemovedImages] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { categories } = await getCategoriesRequest();
        setCategories(categories || []);

        if (isEdit) {
          const { services } = await getMyServicesRequest();
          const service = services.find((item) => item._id === id);

          if (!service) {
            setError("Service not found.");
          } else {
            setForm({
              category: service.category?._id || "",
              title: service.title || "",
              description: service.description || "",
              price: service.price ?? "",
              pricingType: service.pricingType || "fixed",
              estimatedDuration: service.estimatedDuration || "",
            });

            setExistingImages(service.images || []);
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Could not load the form. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    const validFiles = selectedFiles.filter((file) => {
      const validType = ["image/jpeg", "image/png", "image/webp"].includes(
        file.type
      );

      const validSize = file.size <= 5 * 1024 * 1024;

      return validType && validSize;
    });

    if (validFiles.length !== selectedFiles.length) {
      setError("Only JPG, PNG and WEBP images up to 5MB are allowed.");
    } else {
      setError("");
    }

    if (validFiles.length > 4) {
      setError("You can upload a maximum of four images.");
    }

    const limitedFiles = validFiles
      .slice(0, 4 - existingImages.length)
      .map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
      }));

    setFiles(limitedFiles);
    e.target.value = "";
  };

  const removeSelectedImage = (index) => {
    setFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  };

  useEffect(() => {
    return () => {
      files.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, [files]);
  const removeExistingImage = (url) => {
    setExistingImages((prev) => prev.filter((i) => i !== url));
    setRemovedImages((prev) => [...prev, url]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      form.price === "" ||
      Number(form.price) < 0 ||
      !Number.isFinite(Number(form.price))
    ) {
      setError("Please enter a valid price.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();

      payload.append("category", form.category);
      payload.append("title", form.title.trim());
      payload.append("description", form.description.trim());
      payload.append("price", String(Number(form.price)));
      payload.append("pricingType", form.pricingType);

      if (form.estimatedDuration !== "") {
        payload.append(
          "estimatedDuration",
          String(Number(form.estimatedDuration))
        );
      }
      if (isEdit && removedImages.length) {
        payload.append("removedImages", JSON.stringify(removedImages));
      }

      files.forEach((item) => {
        payload.append("images", item.file);
      });

      if (isEdit) {
        await updateServiceRequest(id, payload);
      } else {
        await createServiceRequest(payload);
      }

      navigate("/provider/services");
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F7F5EF]">
        <p className="text-sm font-medium text-[#77786F]">
          Loading service form...
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-[#E4E0D7] bg-white px-4 py-3 text-sm text-[#252B27] outline-none transition focus:border-[#214C3D] focus:ring-2 focus:ring-[#214C3D]/10";

  const labelClass = "mb-2 block text-sm font-semibold text-[#303A33]";

  return (
    <div className="min-h-screen bg-[#F7F5EF] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => navigate("/provider/services")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#77786F] transition hover:text-[#214C3D]"
        >
          <ArrowLeft size={17} />
          Back to my services
        </button>

        <div className="overflow-hidden rounded-2xl border border-[#E7E3D9] bg-white shadow-sm">
          <div className="border-b border-[#E7E3D9] px-6 py-7 sm:px-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#214C3D]/10 text-[#214C3D]">
              <BriefcaseBusiness size={23} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#214C3D]">
              {isEdit ? "Edit your service" : "Create a new service"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#77786F]">
              {isEdit
                ? "Update your service details and keep your listing accurate."
                : "Tell customers what you offer and how much you charge."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7 p-6 sm:p-9">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className={labelClass}>Service category</label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Service title</label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. Professional home cleaning"
                required
                className={inputClass}
              />

              <p className="mt-2 text-xs text-[#92938B]">
                Give your service a clear and professional name.
              </p>
            </div>

            <div>
              <label className={labelClass}>Service description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                maxLength={1500}
                placeholder="Describe what customers can expect from your service..."
                required
                className={`${inputClass} resize-none`}
              />

              <p className="mt-2 text-xs text-[#92938B]">
                Explain what is included in your service.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <IndianRupee size={15} />
                    Price (₦)
                  </span>
                </label>

                <input
                  type="number"
                  name="price"
                  min="0"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="e.g. 15000"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Pricing structure</label>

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
              </div>
            </div>

            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <Clock3 size={15} />
                  Estimated duration
                </span>
              </label>

              <div className="relative">
                <input
                  type="number"
                  name="estimatedDuration"
                  min="0"
                  step="0.5"
                  value={form.estimatedDuration}
                  onChange={handleChange}
                  placeholder="e.g. 2"
                  className={inputClass}
                />

                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#92938B]">
                  Hours
                </span>
              </div>

              <p className="mt-2 text-xs text-[#92938B]">
                Optional. Give customers an idea of how long the service takes.
              </p>
            </div>

            <div className="border-t border-[#E7E3D9] pt-7">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A17B3D]/10 text-[#A17B3D]">
                  <ImagePlus size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-[#214C3D]">
                    Service photos
                  </h2>
                  <p className="text-xs text-[#92938B]">
                    Add up to four photos to showcase your work.
                  </p>
                </div>
              </div>
              {existingImages.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="relative overflow-hidden rounded-xl border border-[#E7E3D9]"
                >
                  <img
                    src={image}
                    alt={`Current service photo ${index + 1}`}
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(image)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-600 shadow"
                    aria-label="Remove photo"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9D5CA] bg-[#FAF9F6] px-5 py-8 text-center transition hover:border-[#214C3D] hover:bg-[#F7F5EF]">
                <ImagePlus size={27} className="mb-3 text-[#A17B3D]" />

                <span className="text-sm font-semibold text-[#214C3D]">
                  Choose service photos
                </span>

                <span className="mt-1 text-xs text-[#92938B]">
                  JPG, PNG or WEBP. Maximum 5MB each.
                </span>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {files.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {files.map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className="relative overflow-hidden rounded-xl border border-[#E7E3D9] bg-white"
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        className="h-24 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeSelectedImage(index)}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-600 shadow"
                        aria-label={`Remove ${item.name}`}
                      >
                        <X size={15} />
                      </button>

                      <p className="truncate px-2 py-2 text-xs text-[#77786F]">
                        {item.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs leading-5 text-[#92938B]">
                Your selected photos will be uploaded when you save this
                service.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#E7E3D9] pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate("/provider/services")}
                className="rounded-xl border border-[#E4E0D7] px-6 py-3 text-sm font-semibold text-[#77786F] transition hover:bg-[#F7F5EF]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#214C3D] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#193B2F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {submitting
                  ? "Saving..."
                  : isEdit
                  ? "Save changes"
                  : "Publish service"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ServiceForm;
