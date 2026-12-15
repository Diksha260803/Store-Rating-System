import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../api.js";
import { validateName, validateEmail, validatePassword, validateAddress } from "../validators.js";

const input = "border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
const emptyFilters = { name: "", email: "", address: "", role: "" };
const emptyForm = { name: "", email: "", password: "", address: "", role: "user" };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadUsers(currentFilters) {
    setLoading(true);
    try {
      const res = await api.get("/admin/users", { params: currentFilters });
      setUsers(res.data);
      setError("");
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers(emptyFilters);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadUsers(filters);
  }

  function handleClear() {
    setFilters(emptyFilters);
    loadUsers(emptyFilters);
  }

  async function handleAdd(e) {
    e.preventDefault();
    setMessage("");
    const msg =
      validateName(form.name) || validateEmail(form.email) ||
      validatePassword(form.password) || validateAddress(form.address);
    if (msg) return setError(msg);

    try {
      await api.post("/admin/users", form);
      setMessage("User added successfully");
      setForm(emptyForm);
      setShowForm(false);
      loadUsers(filters);
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg cursor-pointer transition">
          {showForm ? "Close form" : "Add user"}
        </button>
      </div>

      {error && <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">{error}</p>}
      {message && <p className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-sm mb-4">{message}</p>}

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 mb-5 grid gap-3 sm:grid-cols-2">
          <input className={input} placeholder="Name (20-60 characters)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className={input} type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <select className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="user">Normal User</option>
            <option value="owner">Store Owner</option>
            <option value="admin">System Administrator</option>
          </select>
          <textarea className={`${input} sm:col-span-2`} rows="2" placeholder="Address (max 400 characters)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <button className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2.5 rounded-lg sm:col-span-2 cursor-pointer transition">Save user</button>
        </form>
      )}

      <form onSubmit={handleSearch} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-5 grid gap-3 sm:grid-cols-2 md:grid-cols-5">
        <input className={input} placeholder="Filter by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input className={input} placeholder="Filter by email" value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <input className={input} placeholder="Filter by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
        <select className={input} value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
          <option value="">All roles</option>
          <option value="user">Normal User</option>
          <option value="owner">Store Owner</option>
          <option value="admin">System Administrator</option>
        </select>
        <div className="flex gap-2">
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg cursor-pointer transition flex-1">Search</button>
          <button type="button" onClick={handleClear} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-4 py-2 rounded-lg cursor-pointer transition">Clear</button>
        </div>
      </form>

      {loading ? (
        <p className="text-gray-500 py-8 text-center">Loading...</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Name</th><th className="px-4 py-3 font-semibold whitespace-nowrap">Email</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Address</th><th className="px-4 py-3 font-semibold whitespace-nowrap">Role</th><th className="px-4 py-3 font-semibold whitespace-nowrap">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.length === 0 && (
                <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-500">No users found</td></tr>
              )}
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3 text-gray-600">{u.address}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><Link className="text-blue-600 hover:text-blue-800 font-medium hover:underline" to={`/admin/users/${u.id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
