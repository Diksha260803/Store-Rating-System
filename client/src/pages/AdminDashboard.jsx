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

  if (error) return <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">{error}</p>;
  if (!stats) return <p className="text-gray-500 py-8 text-center">Loading...</p>;

  const card = "bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center";

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={card}><p className="text-sm font-medium text-gray-500">Total Users</p><p className="text-4xl font-bold text-blue-700 mt-2">{stats.totalUsers}</p></div>
        <div className={card}><p className="text-sm font-medium text-gray-500">Total Stores</p><p className="text-4xl font-bold text-blue-700 mt-2">{stats.totalStores}</p></div>
        <div className={card}><p className="text-sm font-medium text-gray-500">Total Ratings</p><p className="text-4xl font-bold text-blue-700 mt-2">{stats.totalRatings}</p></div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/admin/users" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg transition">Manage Users</Link>
        <Link to="/admin/stores" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg transition">Manage Stores</Link>
      </div>
    </div>
  );
}
