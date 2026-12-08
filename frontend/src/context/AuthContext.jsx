// AuthContext keeps the logged-in user and token in one place,
// so every page can know who is logged in.
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Reads the saved login from localStorage when the app starts.
// If the token's 1-hour expiry has passed, we treat the user as logged out.
function getSavedAuth() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  if (!token || !user) return { token: null, user: null };

  // A JWT has 3 parts separated by dots; the middle part holds the expiry time (exp, in seconds)
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return { token: null, user: null };
    }
  } catch {
    return { token: null, user: null };
  }

  return { token, user: JSON.parse(user) };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getSavedAuth);

  // Called after a successful login or registration
  const login = (token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setAuth({ token, user });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuth({ token: null, user: null });
  };

  const value = {
    user: auth.user,
    token: auth.token,
    isLoggedIn: !!auth.token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Small helper so pages can write: const { user, login } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
