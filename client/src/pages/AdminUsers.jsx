import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../api.js";
import { validateName, validateEmail, validatePassword, validateAddress } from "../validators.js";

const input = "border rounded px-3 py-2 w-full";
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
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Users</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 text-white px-4 py-2 rounded">
          {showForm ? "Close form" : "Add user"}
        </button>
      </div>

      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      {message && <p className="bg-green-100 text-green-700 p-2 rounded mb-3">{message}</p>}

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-4 rounded shadow mb-4 grid gap-3 sm:grid-cols-2">
          <input className={input} placeholder="Name (20-60 characters)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className={input} type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <select className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="user">Normal User</option>
            <option value="owner">Store Owner</option>
            <option value="admin">System Administrator</option>
          </select>
          <textarea className={`${input} sm:col-span-2`} rows="2" placeholder="Address (max 400 characters)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <button className="bg-green-600 text-white px-4 py-2 rounded sm:col-span-2">Save user</button>
        </form>
      )}

      <form onSubmit={handleSearch} className="bg-white p-4 rounded shadow mb-4 grid gap-3 sm:grid-cols-5">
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
          <button className="bg-blue-600 text-white px-4 py-2 rounded">Search</button>
          <button type="button" onClick={handleClear} className="bg-gray-300 px-4 py-2 rounded">Clear</button>
        </div>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-2">Name</th><th className="p-2">Email</th>
                <th className="p-2">Address</th><th className="p-2">Role</th><th className="p-2">Details</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr><td colSpan="5" className="p-3 text-gray-500">No users found</td></tr>
              )}
              {users.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="p-2">{u.name}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.address}</td>
                  <td className="p-2">{u.role}</td>
                  <td className="p-2"><Link className="text-blue-600 underline" to={`/admin/users/${u.id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
