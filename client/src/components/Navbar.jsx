import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const link = "hover:underline";

  return (
    <nav className="bg-blue-700 text-white">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
        <span className="font-bold">Store Rating System</span>
        {user.role === "admin" && (
          <>
            <Link className={link} to="/admin">Dashboard</Link>
            <Link className={link} to="/admin/users">Users</Link>
            <Link className={link} to="/admin/stores">Stores</Link>
          </>
        )}
        {user.role === "user" && <Link className={link} to="/stores">Stores</Link>}
        {user.role === "owner" && <Link className={link} to="/owner">My Store</Link>}
        <Link className={link} to="/change-password">Change Password</Link>
        <span className="ml-auto text-sm">{user.name} ({user.role})</span>
        <button onClick={handleLogout} className="bg-white text-blue-700 px-3 py-1 rounded font-medium">
          Logout
        </button>
      </div>
    </nav>
  );
}
