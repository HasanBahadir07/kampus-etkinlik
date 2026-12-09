import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Loading } from "../common/Status";

// Giriş isteyen sayfaların sarmalayıcısı
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  // Token kontrolü bitmeden karar verme: yoksa yenilemede girişe atar
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default ProtectedRoute;
