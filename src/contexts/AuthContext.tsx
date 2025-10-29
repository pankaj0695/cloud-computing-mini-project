import React, { createContext, useContext, useEffect, useState } from "react";

// Lightweight auth user maintained by our app (no Firebase)
export interface AuthUser {
  uid: string;
  email: string;
  role: "student" | "recruiter";
  name?: string;
  profileImage?: string | null;
  createdAt?: string; // ISO string if present
}

interface AuthContextType {
  currentUser: AuthUser | null;
  userProfile: AuthUser | null;
  token: string | null;
  loading: boolean;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore from localStorage on mount
    try {
      const storedToken = localStorage.getItem("auth_token");
      const storedUser = localStorage.getItem("ss_user_profile");
      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser) as AuthUser;
        setToken(storedToken);
        setCurrentUser(parsedUser);
        setUserProfile(parsedUser);
      }
    } catch (e) {
      // ignore parsing issues
    } finally {
      setLoading(false);
    }

    // Sync across tabs (storage events)
    const onStorage = (e: StorageEvent) => {
      if (e.key === "auth_token" || e.key === "ss_user_profile") {
        try {
          const newToken = localStorage.getItem("auth_token");
          const newUserStr = localStorage.getItem("ss_user_profile");
          if (newToken && newUserStr) {
            const parsedUser = JSON.parse(newUserStr) as AuthUser;
            setToken(newToken);
            setCurrentUser(parsedUser);
            setUserProfile(parsedUser);
          } else {
            setToken(null);
            setCurrentUser(null);
            setUserProfile(null);
          }
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setAuth = (user: AuthUser, tkn: string) => {
    setCurrentUser(user);
    setUserProfile(user);
    setToken(tkn);
    localStorage.setItem("auth_token", tkn);
    localStorage.setItem("ss_user_profile", JSON.stringify(user));
  };

  const logout = () => {
    setCurrentUser(null);
    setUserProfile(null);
    setToken(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("ss_user_profile");
  };

  const value = {
    currentUser,
    userProfile,
    token,
    loading,
    setAuth,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
