
import { Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { getSession, homeFor } from "../services/authService";

export default function RoleBasedRoute({
  role,
  children,
  allowPasswordChange = false,
}) {
  const session = getSession();

  return (
    <ProtectedRoute>
      {session?.role !== role ? (
        <Navigate to={homeFor(session?.role)} replace />
      ) : (
        role === "student" &&
        session.mustChangePassword &&
        !allowPasswordChange ? (
          <Navigate to="/student/change-password" replace />
        ) : (
          children
        )
      )}
    </ProtectedRoute>
  );
}
