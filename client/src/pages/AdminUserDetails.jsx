import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getError, showRating } from "../api.js";

export default function AdminUserDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/admin/users/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getError(err)));
  }, [id]);

  if (error) return <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">{error}</p>;
  if (!data) return <p className="text-gray-500 py-8 text-center">Loading...</p>;

  const { user, store } = data;

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-200 max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">User Details</h1>
      <div className="space-y-2 text-sm sm:text-base text-gray-700">
        <p><b className="text-gray-900">Name:</b> {user.name}</p>
        <p><b className="text-gray-900">Email:</b> {user.email}</p>
        <p><b className="text-gray-900">Address:</b> {user.address}</p>
        <p><b className="text-gray-900">Role:</b> <span className="capitalize">{user.role}</span></p>
      </div>

      {user.role === "owner" && (
        <div className="mt-5 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-1.5 text-sm sm:text-base">
          {store ? (
            <>
              <p><b className="text-gray-900">Store:</b> {store.name}</p>
              <p><b className="text-gray-900">Store rating:</b> {showRating(store.average_rating)} ({store.total_ratings} ratings)</p>
            </>
          ) : (
            <p className="text-gray-600">This owner has no store yet.</p>
          )}
        </div>
      )}

      <Link to="/admin/users" className="inline-block mt-5 text-blue-600 hover:text-blue-800 font-medium hover:underline">Back to users</Link>
    </div>
  );
}
