import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../api.js";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/dashboard")
      .then((res) => setStats(res.data))
      .catch((err) => setError(getError(err)));
  }, []);

  if (error) return <p className="bg-red-100 text-red-700 p-2 rounded">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  const card = "bg-white rounded shadow p-6 text-center";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={card}><p className="text-gray-500">Total Users</p><p className="text-4xl font-bold">{stats.totalUsers}</p></div>
        <div className={card}><p className="text-gray-500">Total Stores</p><p className="text-4xl font-bold">{stats.totalStores}</p></div>
        <div className={card}><p className="text-gray-500">Total Ratings</p><p className="text-4xl font-bold">{stats.totalRatings}</p></div>
      </div>
      <div className="mt-6 flex gap-4">
        <Link to="/admin/users" className="bg-blue-600 text-white px-4 py-2 rounded">Manage Users</Link>
        <Link to="/admin/stores" className="bg-blue-600 text-white px-4 py-2 rounded">Manage Stores</Link>
      </div>
    </div>
  );
}
