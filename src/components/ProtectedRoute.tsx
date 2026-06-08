import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type ProtectedRouteProps = {
  publicOnly?: boolean;
};

export default function ProtectedRoute({ publicOnly = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-shell py-10">
        <div className="rounded-lg border border-line bg-white p-6 text-muted shadow-soft">
          Loading...
        </div>
      </div>
    );
  }

  if (publicOnly && user) {
    return <Navigate to="/dashboard" replace />;
  }

  if (!publicOnly && !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
