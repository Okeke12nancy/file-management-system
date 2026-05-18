import { createContext, useContext, useMemo, useState } from "react";
import { clearToken, saveToken } from "../api/client";

const AuthContext = createContext(null);

function getInitialToken() {
  return localStorage.getItem("file_manager_token");
}

function getInitialUser() {
  const saved = localStorage.getItem("file_manager_user");
  return saved ? JSON.parse(saved) : null;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getInitialToken);
  const [user, setUser] = useState(getInitialUser);

  function loginSession(authResult) {
    saveToken(authResult.token);
    localStorage.setItem("file_manager_user", JSON.stringify(authResult.user));
    setToken(authResult.token);
    setUser(authResult.user);
  }

  function logout() {
    clearToken();
    localStorage.removeItem("file_manager_user");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loginSession,
      logout,
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
