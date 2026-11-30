import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

/**
 * Checks if a JWT token is expired, malformed, or invalid
 */
export function isTokenExpired(jwtToken) {
  if (!jwtToken || typeof jwtToken !== "string") return true;
  try {
    const parts = jwtToken.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    if (!payload.exp) return false;
    // Buffer by 5 seconds to prevent edge cases during API calls
    return Date.now() >= payload.exp * 1000 - 5000;
  } catch (e) {
    return true;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore authenticated session on initial load
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem("abhi_bus_token");
      const savedUser = localStorage.getItem("abhi_bus_user");

      if (savedToken && savedUser) {
        if (isTokenExpired(savedToken)) {
          console.warn("Cleared expired or malformed session token from localStorage");
          localStorage.removeItem("abhi_bus_token");
          localStorage.removeItem("abhi_bus_user");
          setToken(null);
          setUser(null);
        } else {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      }
    } catch (e) {
      console.error("Error restoring session:", e);
      localStorage.removeItem("abhi_bus_token");
      localStorage.removeItem("abhi_bus_user");
    } finally {
      setLoading(false);
    }

    // Handle 401 session expiry broadcast from api.js
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
      localStorage.removeItem("abhi_bus_token");
      localStorage.removeItem("abhi_bus_user");
    };

    window.addEventListener("abhibus:auth_expired", handleAuthExpired);
    return () => window.removeEventListener("abhibus:auth_expired", handleAuthExpired);
  }, []);

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("abhi_bus_token", jwtToken);
    localStorage.setItem("abhi_bus_user", JSON.stringify(userData));
  };

  const updateUser = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
    const saved = localStorage.getItem("abhi_bus_user");
    const current = saved ? JSON.parse(saved) : {};
    localStorage.setItem(
      "abhi_bus_user",
      JSON.stringify({ ...current, ...updatedUser })
    );
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("abhi_bus_token");
    localStorage.removeItem("abhi_bus_user");
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
