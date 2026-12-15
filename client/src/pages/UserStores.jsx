import { useEffect, useState } from "react";
import api, { getError, showRating } from "../api.js";

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [choices, setChoices] = useState({}); // { storeId: selected rating }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadStores(searchText) {
    setLoading(true);
    try {
      const res = await api.get("/user/stores", { params: { search: searchText } });
      setStores(res.data);
      setError("");
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStores("");
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadStores(search);
  }

  async function handleRate(store) {
    const rating = Number(choices[store.id] ?? store.my_rating);
    setMessage("");
    setError("");
    try {
      if (store.my_rating) {
        await api.put(`/user/ratings/${store.id}`, { rating });
        setMessage(`Rating updated for ${store.name}`);
      } else {
        await api.post("/user/ratings", { store_id: store.id, rating });
        setMessage(`Rating submitted for ${store.name}`);
      }
      setChoices({ ...choices, [store.id]: undefined });
      loadStores(search);
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Stores</h1>

      <form onSubmit={handleSearch} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-5 flex flex-col sm:flex-row gap-2.5">
        <input
          className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Search by store name or address"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg whitespace-nowrap cursor-pointer transition">Search</button>
      </form>

      {error && <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">{error}</p>}
      {message && <p className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-sm mb-4">{message}</p>}

      {loading ? (
        <p className="text-gray-500 py-8 text-center">Loading...</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Store</th><th className="px-4 py-3 font-semibold whitespace-nowrap">Address</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Average Rating</th><th className="px-4 py-3 font-semibold whitespace-nowrap">Your Rating</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Rate (1-5)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {stores.length === 0 && (
                <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-500">No stores found</td></tr>
              )}
              {stores.map((s) => {
                const selected = choices[s.id] ?? s.my_rating ?? "";
                return (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3 text-gray-600">{s.address}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{showRating(s.average_rating)}</td>
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{s.my_rating ?? "Not rated"}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex gap-2">
                        <select
                          className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          value={selected}
                          onChange={(e) => setChoices({ ...choices, [s.id]: e.target.value })}
                        >
                          <option value="">Select</option>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                        <button
                          disabled={!selected}
                          onClick={() => handleRate(s)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-3.5 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition"
                        >
                          {s.my_rating ? "Update" : "Submit"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
