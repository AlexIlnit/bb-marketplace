import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function AdminRoute({ children }) {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isStaff =
    user.role === "admin" ||
    user.role === "moderator";

  if (!isStaff) {
    return <Navigate to="/" replace />;
  }

  return children;
}