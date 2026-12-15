import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AdminUserDetails from "./pages/AdminUserDetails.jsx";
import AdminStores from "./pages/AdminStores.jsx";
import UserStores from "./pages/UserStores.jsx";
import OwnerDashboard from "./pages/OwnerDashboard.jsx";

// "/" sends each role to its own dashboard
function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  if (user.role === "owner") return <Navigate to="/owner" replace />;
  return <Navigate to="/stores" replace />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 antialiased">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/users/:id" element={<ProtectedRoute roles={["admin"]}><AdminUserDetails /></ProtectedRoute>} />
          <Route path="/admin/stores" element={<ProtectedRoute roles={["admin"]}><AdminStores /></ProtectedRoute>} />

          <Route path="/stores" element={<ProtectedRoute roles={["user"]}><UserStores /></ProtectedRoute>} />
          <Route path="/owner" element={<ProtectedRoute roles={["owner"]}><OwnerDashboard /></ProtectedRoute>} />

          <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
