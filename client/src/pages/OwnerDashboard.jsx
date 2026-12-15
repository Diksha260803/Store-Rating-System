import { useEffect, useState } from "react";
import api, { getError, showRating } from "../api.js";

export default function OwnerDashboard() {
  const [store, setStore] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const storeRes = await api.get("/owner/store");
        const ratingsRes = await api.get("/owner/ratings");
        setStore(storeRes.data);
        setRatings(ratingsRes.data);
      } catch (err) {
        setError(getError(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-gray-500 py-8 text-center">Loading...</p>;
  if (error) return <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-5">My Store</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
        <p className="text-xl font-semibold text-gray-900">{store.name}</p>
        <p className="text-gray-600 text-sm mt-0.5">{store.address}</p>
        <p className="mt-4 text-sm font-medium text-gray-500">Average rating</p>
        <p className="text-4xl font-bold text-blue-700 mt-1">{showRating(store.average_rating)}</p>
        <p className="text-sm text-gray-500 mt-1">{store.total_ratings} ratings in total</p>
      </div>

      <h2 className="text-lg font-semibold text-gray-900 mb-3">Users who rated your store</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-gray-700 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">Name</th><th className="px-4 py-3 font-semibold whitespace-nowrap">Email</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">Rating</th><th className="px-4 py-3 font-semibold whitespace-nowrap">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {ratings.length === 0 && (
              <tr><td colSpan="4" className="px-4 py-6 text-center text-gray-500">No one has rated your store yet</td></tr>
            )}
            {ratings.map((r) => (
              <tr key={r.user_id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                <td className="px-4 py-3 text-gray-600">{r.email}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{r.rating}</td>
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{new Date(r.updated_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
