import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { loginFn, getMeFn } from "@/lib/auth.server";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

export interface AuthState {
  user: AuthUser | null;
  session: null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (
    email: string,
    password: string,
  ) => Promise<{ error?: string; needsEmailConfirmation?: boolean }>;
  logout: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const callLogin = useServerFn(loginFn);
  const callGetMe = useServerFn(getMeFn);

  // On mount, check if we have a stored token
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    callGetMe()
      .then((result) => {
        if (result.user) {
          setUser(result.user as AuthUser);
          setIsAdmin(result.user.role === "admin");
        } else {
          // Token invalid, clear it
          localStorage.removeItem("auth_token");
        }
      })
      .catch(() => {
        localStorage.removeItem("auth_token");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const result = await callLogin({ data: { email, password } });
      localStorage.setItem("auth_token", result.token);
      setUser(result.user as AuthUser);
      setIsAdmin(result.user.role === "admin");
      return {};
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Eroare la autentificare" };
    }
  };

  const signup = async (_email: string, _password: string) => {
    // Signup is disabled in the local version — admins are created from the admin panel
    return { error: "Înregistrarea nu este disponibilă. Contactează administratorul." };
  };

  const logout = async () => {
    localStorage.removeItem("auth_token");
    setUser(null);
    setIsAdmin(false);
  };

  const refreshAdminStatus = async () => {
    if (user) setIsAdmin(user.role === "admin");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session: null,
        isAuthenticated: !!user,
        isLoading,
        isAdmin,
        login,
        signup,
        logout,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
