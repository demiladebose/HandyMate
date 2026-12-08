import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { resetPasswordRequest } from "../../services/authService";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("Passwords do not match");

    setSubmitting(true);
    try {
      const data = await resetPasswordRequest(token, password);
      setSuccess(data.message);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const input =
    "w-full rounded-xl border border-[#E4E0D7] px-4 py-3 text-sm outline-none focus:border-[#214C3D]";

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F7F5EF] px-5 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md border border-[#E7E3D9] bg-white p-8"
      >
        <h1 className="text-2xl font-semibold text-[#214C3D]">
          Choose a new password
        </h1>

        {error && (
          <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}{" "}
            {error.includes("expired") && (
              <Link to="/forgot-password" className="font-semibold underline">
                Request a new link
              </Link>
            )}
          </p>
        )}
        {success && (
          <p className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        <label className="mb-2 mt-6 block text-sm font-semibold text-[#4C554D]">
          New password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
          className={input}
        />

        <label className="mb-2 mt-5 block text-sm font-semibold text-[#4C554D]">
          Confirm new password
        </label>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          className={input}
        />

        <button
          type="submit"
          disabled={submitting || Boolean(success)}
          className="mt-6 w-full bg-[#214C3D] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183C30] disabled:opacity-60"
        >
          {submitting ? "Saving..." : "Reset password"}
        </button>
      </form>
    </main>
  );
};

export default ResetPassword;
