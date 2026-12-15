import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api, { getError } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { validateName, validateEmail, validatePassword, validateAddress } from "../validators.js";

const input = "border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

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
    <div className="max-w-md mx-auto mt-8 sm:mt-12 bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-200">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Sign up</h1>
      <p className="text-sm text-gray-500 mb-5">Create a customer account to rate stores</p>
      {error && <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className={input} name="name" placeholder="Full name (20-60 characters)" value={form.name} onChange={handleChange} />
        <input className={input} name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <textarea className={input} name="address" rows="3" placeholder="Address (max 400 characters)" value={form.address} onChange={handleChange} />
        <input className={input} type="password" name="password" placeholder="Password (8-16, 1 uppercase, 1 special)" value={form.password} onChange={handleChange} />
        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition">
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-5 text-sm text-gray-600 text-center">
        Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">Login</Link>
      </p>
    </div>
  );
}
