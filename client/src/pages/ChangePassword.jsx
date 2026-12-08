import { useState } from "react";
import { Link } from "react-router-dom";
import { changePasswordRequest } from "../services/authService";

const ChangePassword = () => {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (form.next !== form.confirm)
      return setError("New passwords do not match");

    setSubmitting(true);
    try {
      const data = await changePasswordRequest(form.current, form.next);
      setSuccess(data.message);
      setForm({ current: "", next: "", confirm: "" });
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
  const label = "mb-2 mt-5 block text-sm font-semibold text-[#4C554D]";

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F7F5EF] px-5 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md border border-[#E7E3D9] bg-white p-8"
      >
        <h1 className="text-2xl font-semibold text-[#214C3D]">
          Change password
        </h1>

        {error && (
          <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}
        {success && (
          <p className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        <label className={label}>Current password</label>
        <input
          type="password"
          name="current"
          value={form.current}
          onChange={handleChange}
          required
          className={input}
        />

        <label className={label}>New password</label>
        <input
          type="password"
          name="next"
          value={form.next}
          onChange={handleChange}
          minLength={6}
          required
          className={input}
        />

        <label className={label}>Confirm new password</label>
        <input
          type="password"
          name="confirm"
          value={form.confirm}
          onChange={handleChange}
          required
          className={input}
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full bg-[#214C3D] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183C30] disabled:opacity-60"
        >
          {submitting ? "Saving..." : "Update password"}
        </button>

        <p className="mt-5 text-center text-sm">
          <Link to="/dashboard" className="font-semibold text-[#214C3D]">
            Back to dashboard
          </Link>
        </p>
      </form>
    </main>
  );
};

export default ChangePassword;
