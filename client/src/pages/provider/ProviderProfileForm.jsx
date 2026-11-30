import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMyProfileRequest,
  createProfileRequest,
  updateProfileRequest,
} from "../../services/providerService";

const ProviderProfileForm = () => {
  const navigate = useNavigate();
  const [exists, setExists] = useState(false);
  const [form, setForm] = useState({
    bio: "",
    skills: "",
    experienceYears: 0,
    city: "",
    areas: "",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { profile } = await getMyProfileRequest();
        setExists(true);
        setForm({
          bio: profile.bio,
          skills: profile.skills.join(", "),
          experienceYears: profile.experienceYears,
          city: profile.serviceAreas[0]?.city || "",
          areas: profile.serviceAreas
            .map((a) => a.area)
            .filter(Boolean)
            .join(", "),
        });
      } catch (err) {
        if (err.response?.status !== 404) {
          setError("Could not load your profile");
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const areaList = form.areas
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
    const payload = {
      bio: form.bio,
      skills: form.skills,
      experienceYears: Number(form.experienceYears),
      serviceAreas: areaList.length
        ? areaList.map((area) => ({ city: form.city, area }))
        : form.city
        ? [{ city: form.city, area: "" }]
        : [],
    };

    try {
      if (exists) {
        await updateProfileRequest(payload);
        setSuccess("Profile updated");
      } else {
        await createProfileRequest(payload);
        navigate("/dashboard", { replace: true });
      }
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
        <h1 className="mb-1 text-2xl font-bold text-brand">
          {exists ? "Edit provider profile" : "Set up your provider profile"}
        </h1>
        <p className="mb-6 text-sm text-gray-500">
          This is what customers see before booking you.
        </p>

        {error && (
          <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}
        {success && (
          <p className="mb-4 rounded bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        <label className="mb-1 block text-sm">About you</label>
        <textarea
          name="bio"
          value={form.bio}
          onChange={handleChange}
          maxLength={1000}
          rows={4}
          required
          className={inputClass}
        />

        <label className="mb-1 block text-sm">
          Skills (separate with commas)
        </label>
        <input
          name="skills"
          value={form.skills}
          onChange={handleChange}
          placeholder="house cleaning, ironing"
          className={inputClass}
        />

        <label className="mb-1 block text-sm">Years of experience</label>
        <input
          type="number"
          name="experienceYears"
          min="0"
          max="60"
          value={form.experienceYears}
          onChange={handleChange}
          className={inputClass}
        />

        <label className="mb-1 block text-sm">City you work in</label>
        <input
          name="city"
          value={form.city}
          onChange={handleChange}
          placeholder="Ibadan"
          required
          className={inputClass}
        />

        <label className="mb-1 block text-sm">
          Areas (separate with commas)
        </label>
        <input
          name="areas"
          value={form.areas}
          onChange={handleChange}
          placeholder="Bodija, Ring Road, Challenge"
          className="mb-6 w-full rounded-lg border border-gray-300 p-2 focus:outline-brand-light"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-light disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : exists
            ? "Save changes"
            : "Create profile"}
        </button>
      </form>
    </div>
  );
};

export default ProviderProfileForm;
