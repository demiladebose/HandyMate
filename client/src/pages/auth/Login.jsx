import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form.email, form.password);
      navigate(redirectTo, { replace: true });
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

  return (
    <main className="flex min-h-[calc(100vh-70px)] items-center justify-center bg-[#F7F5EF] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden border border-[#E9E5DC] bg-white md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-[#214C3D] p-10 text-white md:flex lg:p-14">
          <Link to="/">
            <img
              src="/handymate.png"
              alt="HandyMate"
              className="h-[150px] w-auto object-contain"
            />
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E0BD78]">
              GOOD TO HAVE YOU BACK
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-tight">
              A little help can make a big difference.
            </h2>
            <p className="mt-5 text-sm leading-8 text-white/70">
              Connect with helpful people, manage your bookings and make
              everyday life easier.
            </p>
          </div>

          <p className="text-xs text-white/50">
            Making everyday tasks a little easier.
          </p>
        </div>

        <div className="p-7 sm:p-10 lg:p-14">
          <Link to="/" className="text-xl font-bold text-[#214C3D] md:hidden">
            Handy<span className="text-[#D7A542]">Mate.</span>
          </Link>

          <div className="mt-5 md:mt-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17B3D]">
              WELCOME BACK
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#214C3D]">
              Good to see you again.
            </h1>
            <p className="mt-3 text-sm text-[#77786F]">
              Log in to continue to your HandyMate account.
            </p>
          </div>

          {error && (
            <p className="mt-6 bg-red-50 p-4 text-sm text-red-700">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="mt-8">
            <div className="mb-6">
              <label className="text-sm font-medium text-[#214C3D]">
                Email address
              </label>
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

            <div className="mb-7">
              <label className="text-sm font-medium text-[#214C3D]">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className={inputClass}
              />
            </div>
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-[#214C3D]"
            >
              Forgot password?
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#214C3D] py-4 text-sm font-semibold text-white transition hover:bg-[#17392E] disabled:opacity-60"
            >
              {submitting ? "Logging in..." : "Log in to your account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#77786F]">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#214C3D] underline decoration-[#D7A542] underline-offset-4"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Login;
