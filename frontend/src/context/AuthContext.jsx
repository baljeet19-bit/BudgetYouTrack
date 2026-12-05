import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import { getSession, loginUser, logoutUser } from "../services/authService";
import { setCsrfToken } from "../api/axiosInstance.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    try {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
    } catch {
      // Legacy cleanup is best effort when the browser blocks storage access.
    }
    getSession(controller.signal)
      .then((session) => {
        if (controller.signal.aborted) return;
        setCsrfToken(session.csrfToken);
        setUser(session.user);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const login = async (credentials) => {
    const { data } = await loginUser(credentials);
    setCsrfToken(data.csrfToken);
    setUser(data.user);
    return data.user;
  };

  const clearSession = useCallback(() => {
    setCsrfToken(undefined);
    setUser(null);
  }, []);

  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      if (error.response?.status !== 401) throw error;
    }
    clearSession();
  };

  useEffect(() => {
    window.addEventListener("auth:unauthorized", clearSession);

    return () => {
      window.removeEventListener("auth:unauthorized", clearSession);
    };
  }, [clearSession]);

  if (loading) return <p role="status">Checking your session…</p>;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Consumers access the provider through this hook.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
