import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi } from "../api/authApi";
import { TOKEN_KEY, USER_KEY } from "../api/axiosClient";

const AuthContext = createContext(null);

export function getHomePathForRole(role) {
  return role === "STUDENT" ? "/my-profile" : "/dashboard";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  // Verify existing JWT on app startup
  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const verifiedUser = await authApi.getMe();
        if (active) {
          setUser(verifiedUser);
          localStorage.setItem(USER_KEY, JSON.stringify(verifiedUser));
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [token, clearSession]);

  // Listen for 401 unauthorized events emitted by the Axios interceptor
  useEffect(() => {
    window.addEventListener("sms:unauthorized", clearSession);
    return () => window.removeEventListener("sms:unauthorized", clearSession);
  }, [clearSession]);

  const login = async (credentials) => {
    const result = await authApi.login(credentials);
    persistSession(result.token, result.user);
    return result.user;
  };

  const register = async (payload) => {
    const result = await authApi.register(payload);
    persistSession(result.token, result.user);
    return result.user;
  };

  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial };
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const logout = async () => {
    try {
      if (token) {
        await authApi.logout();
      }
    } catch {
      // Clear local session even if the backend is unreachable
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === "ADMIN",
        isStudent: user?.role === "STUDENT",
        login,
        register,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
