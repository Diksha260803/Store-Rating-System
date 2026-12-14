import { useEffect, useState } from "react";
import api, { getError, showRating } from "../api.js";
import { validateName, validateEmail, validateAddress } from "../validators.js";

const input = "border rounded px-3 py-2 w-full";
const emptyFilters = { name: "", email: "", address: "" };
const emptyForm = { name: "", email: "", address: "", owner_id: "" };

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadStores(currentFilters) {
    setLoading(true);
    try {
      const res = await api.get("/admin/stores", { params: currentFilters });
      setStores(res.data);
      setError("");
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  async function loadOwners() {
    try {
      const res = await api.get("/admin/owners");
      setOwners(res.data);
    } catch (err) {
      setError(getError(err));
    }
  }

  useEffect(() => {
    loadStores(emptyFilters);
    loadOwners();
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadStores(filters);
  }

  function handleClear() {
    setFilters(emptyFilters);
    loadStores(emptyFilters);
  }

  async function handleAdd(e) {
    e.preventDefault();
    setMessage("");
    const msg = validateName(form.name) || validateEmail(form.email) || validateAddress(form.address);
    if (msg) return setError(msg);

    try {
      await api.post("/admin/stores", form);
      setMessage("Store added successfully");
      setForm(emptyForm);
      setShowForm(false);
      loadStores(filters);
      loadOwners();
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Stores</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 text-white px-4 py-2 rounded">
          {showForm ? "Close form" : "Add store"}
        </button>
      </div>

      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      {message && <p className="bg-green-100 text-green-700 p-2 rounded mb-3">{message}</p>}

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-4 rounded shadow mb-4 grid gap-3 sm:grid-cols-2">
          <input className={input} placeholder="Store name (20-60 characters)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="Store email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <select className={`${input} sm:col-span-2`} value={form.owner_id} onChange={(e) => setForm({ ...form, owner_id: e.target.value })}>
            <option value="">No owner (assign later)</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
            ))}
          </select>
          <textarea className={`${input} sm:col-span-2`} rows="2" placeholder="Address (max 400 characters)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <button className="bg-green-600 text-white px-4 py-2 rounded sm:col-span-2">Save store</button>
        </form>
      )}

      <form onSubmit={handleSearch} className="bg-white p-4 rounded shadow mb-4 grid gap-3 sm:grid-cols-4">
        <input className={input} placeholder="Filter by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input className={input} placeholder="Filter by email" value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <input className={input} placeholder="Filter by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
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
                <th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Address</th>
                <th className="p-2">Owner</th><th className="p-2">Average Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 && (
                <tr><td colSpan="5" className="p-3 text-gray-500">No stores found</td></tr>
              )}
              {stores.map((s) => (
                <tr key={s.id} className="border-t">
                  <td className="p-2">{s.name}</td>
                  <td className="p-2">{s.email}</td>
                  <td className="p-2">{s.address}</td>
                  <td className="p-2">{s.owner_name || "-"}</td>
                  <td className="p-2">{showRating(s.average_rating)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
