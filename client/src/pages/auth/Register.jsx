import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    role: "seeker",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    setSubmitting(true);

    try {
      const { confirmPassword, ...payload } = form;
      await register(payload);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-2 w-full border border-[#DDD9CE] bg-[#FCFBF8] px-4 py-3 text-sm outline-none transition placeholder:text-[#AAA79D] focus:border-[#426B58] focus:ring-2 focus:ring-[#426B58]/10";

  const labelClass = "text-sm font-medium text-[#214C3D]";

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8">
      <div className="mx-auto grid max-w-5xl overflow-hidden border border-[#E9E5DC] bg-white md:grid-cols-[0.8fr_1.2fr]">
        {/* Branding panel */}
        <div className="hidden flex-col bg-[#214C3D] p-10 text-white md:flex lg:p-12">
          {/* Logo */}
          <Link to="/" className="mb-8 block w-fit">
            <img
              src="/handymate.png"
              alt="HandyMate"
              className="h-[110px] w-auto max-w-[280px] object-contain object-left"
            />
          </Link>

          {/* Branding text */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E0BD78]">
              YOUR NEXT STEP STARTS HERE
            </p>

            <h2 className="mt-5 text-4xl font-semibold leading-tight">
              Find help. Share skills. Make life easier.
            </h2>

            <p className="mt-5 text-sm leading-8 text-white/70">
              Whether you need an extra hand or have a skill worth sharing,
              there's a place for you on HandyMate.
            </p>
          </div>

          <p className="mt-auto pt-16 text-xs text-white/50">
            Welcome to HandyMate.
          </p>
        </div>

        {/* Registration form */}
        <div className="p-6 sm:p-10 lg:p-12">
          {/* Mobile logo */}
          <Link to="/" className="mb-6 block w-fit md:hidden">
            <img
              src="/handymate.png"
              alt="HandyMate"
              className="h-[75px] w-auto max-w-[240px] object-contain object-left"
            />
          </Link>

          <div className="mt-2 md:mt-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              JOIN HANDYMATE
            </p>

            <h1 className="mt-3 text-3xl font-semibold text-[#214C3D]">
              Create your account.
            </h1>

            <p className="mt-2 text-sm text-[#77786F]">Let's get you set up.</p>
          </div>

          {error && (
            <p className="mt-6 bg-red-50 p-4 text-sm text-red-700">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="mt-7">
            <div className="mb-5">
              <label className={labelClass}>Full name</label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Your full name"
                required
                className={inputClass}
              />
            </div>

            <div className="mb-5">
              <label className={labelClass}>Email address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className={inputClass}
              />
            </div>

            <div className="mb-5">
              <label className={labelClass}>Phone number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Your phone number"
                required
                className={inputClass}
              />
            </div>

            <div className="mb-5">
              <label className={labelClass}>Location</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Ibadan, Oyo"
                required
                className={inputClass}
              />
            </div>

            <div className="mb-6">
              <label className={labelClass}>
                What brings you to HandyMate?
              </label>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "seeker" })}
                  className={`border p-4 text-left transition ${
                    form.role === "seeker"
                      ? "border-[#214C3D] bg-[#F1F4EF]"
                      : "border-[#E4E0D7] hover:border-[#A8B9A9]"
                  }`}
                >
                  <span className="text-2xl">⌕</span>
                  <p className="mt-2 text-sm font-semibold text-[#214C3D]">
                    I need help
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#77786F]">
                    Find and book everyday services.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "provider" })}
                  className={`border p-4 text-left transition ${
                    form.role === "provider"
                      ? "border-[#214C3D] bg-[#F1F4EF]"
                      : "border-[#E4E0D7] hover:border-[#A8B9A9]"
                  }`}
                >
                  <span className="text-2xl">✦</span>
                  <p className="mt-2 text-sm font-semibold text-[#214C3D]">
                    I offer services
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#77786F]">
                    Share your skills and earn.
                  </p>
                </button>
              </div>
            </div>

            <div className="mb-5">
              <label className={labelClass}>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                minLength={6}
                placeholder="Create a password"
                required
                className={inputClass}
              />
            </div>

            <div className="mb-7">
              <label className={labelClass}>Confirm password</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Enter your password again"
                required
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#214C3D] py-4 text-sm font-semibold text-white transition hover:bg-[#17392E] disabled:opacity-60"
            >
              {submitting ? "Creating account..." : "Create my account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#77786F]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#214C3D] underline decoration-[#D7A542] underline-offset-4"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Register;
