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
          bio: profile.bio || "",
          skills: (profile.skills || []).join(", "),
          experienceYears: profile.experienceYears || 0,
          city: profile.serviceAreas?.[0]?.city || "",
          areas: (profile.serviceAreas || [])
            .map((area) => area.area)
            .filter(Boolean)
            .join(", "),
        });
      } catch (err) {
        if (err.response?.status !== 404) {
          setError("Could not load your profile.");
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const areaList = form.areas
      .split(",")
      .map((area) => area.trim())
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
        setSuccess("Your profile has been updated successfully.");
      } else {
        await createProfileRequest(payload);
        navigate("/dashboard", { replace: true });
      }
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
      <div className="min-h-screen bg-[#F7F5EF] p-16 text-center text-[#77786F]">
        Loading your profile...
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full border border-[#DDD9CE] bg-[#FCFBF8] px-4 py-3 text-sm text-[#292D29] outline-none transition placeholder:text-[#AAA79D] focus:border-[#426B58] focus:ring-2 focus:ring-[#426B58]/10";

  const labelClass = "block text-sm font-medium text-[#214C3D]";

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
            YOUR PROFESSIONAL PROFILE
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-[#214C3D]">
            {exists ? "Edit your profile" : "Introduce yourself"}
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#77786F]">
            Help customers understand your experience, skills and the services
            you offer.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border border-[#E9E5DC] bg-white p-6 sm:p-9"
        >
          {error && (
            <p className="mb-6 bg-red-50 p-4 text-sm text-red-700">{error}</p>
          )}

          {success && (
            <p className="mb-6 bg-[#EAF2EB] p-4 text-sm text-[#39714D]">
              {success}
            </p>
          )}

          <div className="mb-7">
            <label className={labelClass}>About you</label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              maxLength={1000}
              rows={5}
              required
              placeholder="Tell customers about yourself and the work you do..."
              className={inputClass}
            />
            <p className="mt-2 text-right text-xs text-[#929188]">
              {form.bio.length}/1000 characters
            </p>
          </div>

          <div className="mb-7">
            <label className={labelClass}>Your skills</label>
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="House cleaning, ironing, cooking..."
              className={inputClass}
            />
            <p className="mt-2 text-xs text-[#929188]">
              Separate each skill with a comma.
            </p>
          </div>

          <div className="mb-7">
            <label className={labelClass}>Years of experience</label>
            <input
              type="number"
              name="experienceYears"
              min="0"
              max="60"
              value={form.experienceYears}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="mb-7">
            <label className={labelClass}>City you work in</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="e.g. Ibadan"
              required
              className={inputClass}
            />
          </div>

          <div className="mb-8">
            <label className={labelClass}>Service areas</label>
            <input
              name="areas"
              value={form.areas}
              onChange={handleChange}
              placeholder="Bodija, Ring Road, Challenge"
              className={inputClass}
            />
            <p className="mt-2 text-xs text-[#929188]">
              List the neighbourhoods where you provide services.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#214C3D] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#17392E] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? "Saving profile..."
              : exists
              ? "Save changes"
              : "Create my profile"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default ProviderProfileForm;
