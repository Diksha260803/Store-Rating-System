import { useState } from "react";
import api, { getError } from "../api.js";
import { validatePassword } from "../validators.js";

const input = "border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    const msg =
      (form.currentPassword ? null : "Current password is required") ||
      validatePassword(form.newPassword) ||
      (form.newPassword === form.confirmPassword ? null : "New password and confirm password do not match");
    if (msg) return setError(msg);

    setLoading(true);
    try {
      const res = await api.put("/auth/change-password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setMessage(res.data.message);
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-6 bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-200">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Change Password</h1>
      <p className="text-sm text-gray-500 mb-5">Update your account password</p>
      {error && <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">{error}</p>}
      {message && <p className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-sm mb-4">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className={input} type="password" name="currentPassword" placeholder="Current password" value={form.currentPassword} onChange={handleChange} />
        <input className={input} type="password" name="newPassword" placeholder="New password" value={form.newPassword} onChange={handleChange} />
        <input className={input} type="password" name="confirmPassword" placeholder="Confirm new password" value={form.confirmPassword} onChange={handleChange} />
        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition">
          {loading ? "Saving..." : "Change password"}
        </button>
      </form>
    </div>
  );
}
