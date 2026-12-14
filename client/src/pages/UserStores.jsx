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
      <h1 className="text-2xl font-bold mb-4">Stores</h1>

      <form onSubmit={handleSearch} className="bg-white p-4 rounded shadow mb-4 flex gap-2">
        <input
          className="border rounded px-3 py-2 w-full"
          placeholder="Search by store name or address"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Search</button>
      </form>

      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      {message && <p className="bg-green-100 text-green-700 p-2 rounded mb-3">{message}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-2">Store</th><th className="p-2">Address</th>
                <th className="p-2">Average Rating</th><th className="p-2">Your Rating</th>
                <th className="p-2">Rate (1-5)</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 && (
                <tr><td colSpan="5" className="p-3 text-gray-500">No stores found</td></tr>
              )}
              {stores.map((s) => {
                const selected = choices[s.id] ?? s.my_rating ?? "";
                return (
                  <tr key={s.id} className="border-t">
                    <td className="p-2">{s.name}</td>
                    <td className="p-2">{s.address}</td>
                    <td className="p-2">{showRating(s.average_rating)}</td>
                    <td className="p-2">{s.my_rating ?? "Not rated"}</td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <select
                          className="border rounded px-2 py-1"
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
                          className="bg-blue-600 text-white px-3 py-1 rounded disabled:opacity-50"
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
