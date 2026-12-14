import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api, { getError } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { validateName, validateEmail, validatePassword, validateAddress } from "../validators.js";

const input = "border rounded px-3 py-2 w-full";

export default function Signup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const msg =
      validateName(form.name) || validateEmail(form.email) ||
      validateAddress(form.address) || validatePassword(form.password);
    if (msg) return setError(msg);

    setLoading(true);
    try {
      await api.post("/auth/register", form);
      alert("Registration successful. Please login.");
      navigate("/login");
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Sign up</h1>
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input className={input} name="name" placeholder="Full name (20-60 characters)" value={form.name} onChange={handleChange} />
        <input className={input} name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <textarea className={input} name="address" rows="3" placeholder="Address (max 400 characters)" value={form.address} onChange={handleChange} />
        <input className={input} type="password" name="password" placeholder="Password (8-16, 1 uppercase, 1 special)" value={form.password} onChange={handleChange} />
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50">
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already have an account? <Link to="/login" className="text-blue-600 underline">Login</Link>
      </p>
    </div>
  );
}
