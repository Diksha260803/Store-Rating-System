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

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="bg-red-100 text-red-700 p-2 rounded">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Store</h1>

      <div className="bg-white p-6 rounded shadow mb-6">
        <p className="text-xl font-semibold">{store.name}</p>
        <p className="text-gray-600">{store.address}</p>
        <p className="mt-3 text-gray-500">Average rating</p>
        <p className="text-4xl font-bold">{showRating(store.average_rating)}</p>
        <p className="text-gray-500">{store.total_ratings} ratings in total</p>
      </div>

      <h2 className="text-xl font-semibold mb-2">Users who rated your store</h2>
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2">Name</th><th className="p-2">Email</th>
              <th className="p-2">Rating</th><th className="p-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {ratings.length === 0 && (
              <tr><td colSpan="4" className="p-3 text-gray-500">No one has rated your store yet</td></tr>
            )}
            {ratings.map((r) => (
              <tr key={r.user_id} className="border-t">
                <td className="p-2">{r.name}</td>
                <td className="p-2">{r.email}</td>
                <td className="p-2">{r.rating}</td>
                <td className="p-2">{new Date(r.updated_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
