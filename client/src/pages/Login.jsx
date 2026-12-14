import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api, { getError } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { validateEmail } from "../validators.js";

const input = "border rounded px-3 py-2 w-full";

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
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input className={input} name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input className={input} type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} />
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        New user? <Link to="/signup" className="text-blue-600 underline">Create an account</Link>
      </p>
    </div>
  );
}
