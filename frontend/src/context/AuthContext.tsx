import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as authService from "../api/auth-service";
import { getErrorStatus, TOKEN_KEY } from "../api/client";
import type { User } from "../types/user";

interface AuthContextValue {
  user: User | null;
  loading: boolean; // açılışta token kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa /auth/me cevabını beklememiz gerekiyor
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  // Sayfa yenilenince: state sıfırlandı ama token localStorage'da duruyor olabilir.
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return; // yapacak bir şey yok

    let cancelled = false;
    authService
      .getCurrentUser()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz → sil
        if (getErrorStatus(err) === 401) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email: string, password: string) {
    const { token, user: loggedIn } = await authService.login(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedIn);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("AuthProvider bulunamadı");
  return value;
}
