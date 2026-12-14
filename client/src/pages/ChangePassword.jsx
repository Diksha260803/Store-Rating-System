import { useState } from "react";
import api, { getError } from "../api.js";
import { validatePassword } from "../validators.js";

const input = "border rounded px-3 py-2 w-full";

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
    <div className="max-w-md mx-auto mt-6 bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Change Password</h1>
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      {message && <p className="bg-green-100 text-green-700 p-2 rounded mb-3">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input className={input} type="password" name="currentPassword" placeholder="Current password" value={form.currentPassword} onChange={handleChange} />
        <input className={input} type="password" name="newPassword" placeholder="New password" value={form.newPassword} onChange={handleChange} />
        <input className={input} type="password" name="confirmPassword" placeholder="Confirm new password" value={form.confirmPassword} onChange={handleChange} />
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50">
          {loading ? "Saving..." : "Change password"}
        </button>
      </form>
    </div>
  );
}
