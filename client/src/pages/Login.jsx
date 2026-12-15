import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api, { getError } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { validateEmail } from "../validators.js";

const input = "border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const msg = validateEmail(form.email) || (form.password ? null : "Password is required");
    if (msg) return setError(msg);

    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      login(res.data.token, res.data.user);
      navigate("/");
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-8 sm:mt-12 bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-200">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Login</h1>
      <p className="text-sm text-gray-500 mb-5">Sign in to your Store Rating System account</p>
      {error && <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className={input} name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input className={input} type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} />
        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="mt-5 text-sm text-gray-600 text-center">
        New user? <Link to="/signup" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
