import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPasswordRequest } from "../../services/authService";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const data = await forgotPasswordRequest(email);
      setMessage(data.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F7F5EF] px-5 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md border border-[#E7E3D9] bg-white p-8"
      >
        <h1 className="text-2xl font-semibold text-[#214C3D]">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm text-[#77786F]">
          Enter your email and we'll send you a link to reset it.
        </p>

        {error && (
          <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        <label className="mb-2 mt-6 block text-sm font-semibold text-[#4C554D]">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-xl border border-[#E4E0D7] px-4 py-3 text-sm outline-none focus:border-[#214C3D]"
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full bg-[#214C3D] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183C30] disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send reset link"}
        </button>

        <p className="mt-5 text-center text-sm text-[#77786F]">
          <Link to="/login" className="font-semibold text-[#214C3D]">
            Back to log in
          </Link>
        </p>
      </form>
    </main>
  );
};

export default ForgotPassword;
