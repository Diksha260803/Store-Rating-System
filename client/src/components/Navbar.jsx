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

  const link = "px-2.5 py-1.5 rounded-md text-sm font-medium hover:bg-blue-600 transition";

  return (
    <nav className="bg-blue-700 text-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 sm:px-6 flex flex-wrap items-center gap-2 sm:gap-3">
        <span className="font-bold text-lg tracking-tight mr-2">Store Rating System</span>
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
        <span className="ml-auto bg-blue-800/70 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">{user.name} ({user.role})</span>
        <button onClick={handleLogout} className="bg-white text-blue-700 hover:bg-blue-50 px-3.5 py-1.5 rounded-md text-sm font-medium shadow-xs cursor-pointer transition">
          Logout
        </button>
      </div>
    </nav>
  );
}
