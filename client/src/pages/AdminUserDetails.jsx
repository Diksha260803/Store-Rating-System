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

  if (error) return <p className="bg-red-100 text-red-700 p-2 rounded">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { user, store } = data;

  return (
    <div className="bg-white p-6 rounded shadow max-w-xl">
      <h1 className="text-2xl font-bold mb-4">User Details</h1>
      <p><b>Name:</b> {user.name}</p>
      <p><b>Email:</b> {user.email}</p>
      <p><b>Address:</b> {user.address}</p>
      <p><b>Role:</b> {user.role}</p>

      {user.role === "owner" && (
        <div className="mt-4 p-3 bg-gray-100 rounded">
          {store ? (
            <>
              <p><b>Store:</b> {store.name}</p>
              <p><b>Store rating:</b> {showRating(store.average_rating)} ({store.total_ratings} ratings)</p>
            </>
          ) : (
            <p>This owner has no store yet.</p>
          )}
        </div>
      )}

      <Link to="/admin/users" className="inline-block mt-4 text-blue-600 underline">Back to users</Link>
    </div>
  );
}
