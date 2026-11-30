"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface User {
  id: string | number;
  name: string;
  email: string;
  role?: string;
  phone?: string;
  avatar?: string;
}

interface ToastInfo {
  message: string;
  type?: "info" | "success" | "error";
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  
  // Modals
  isAuthModalOpen: boolean;
  authModalMode: "login" | "register";
  openAuthModal: (mode?: "login" | "register") => void;
  closeAuthModal: () => void;

  isBookingModalOpen: boolean;
  bookingServiceType?: string;
  openBookingModal: (serviceType?: string) => void;
  closeBookingModal: () => void;

  isAssessmentOpen: boolean;
  openAssessment: () => void;
  closeAssessment: () => void;

  // Toast
  toast: ToastInfo | null;
  showToast: (message: string, type?: "info" | "success" | "error") => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingServiceType, setBookingServiceType] = useState<string | undefined>(undefined);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);

  const [toast, setToast] = useState<ToastInfo | null>(null);

  // Load from localStorage on client mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("ruqyah_token");
      const storedUser = localStorage.getItem("ruqyah_user");
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch {
      // ignore
    }
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    try {
      localStorage.setItem("ruqyah_token", newToken);
      localStorage.setItem("ruqyah_user", JSON.stringify(newUser));
    } catch {
      // ignore
    }
    showToast(`مرحباً بك، ${newUser.name}`, "success");
    closeAuthModal();
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem("ruqyah_token");
      localStorage.removeItem("ruqyah_user");
    } catch {
      // ignore
    }
    showToast("تم تسجيل الخروج بنجاح", "info");
  };

  const updateUser = (updated: User) => {
    setUser(updated);
    try {
      localStorage.setItem("ruqyah_user", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const openAuthModal = (mode: "login" | "register" = "login") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  const openBookingModal = (serviceType?: string) => {
    setBookingServiceType(serviceType);
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => setIsBookingModalOpen(false);

  const openAssessment = () => setIsAssessmentOpen(true);
  const closeAssessment = () => setIsAssessmentOpen(false);

  const showToast = (message: string, type: "info" | "success" | "error" = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        updateUser,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        isBookingModalOpen,
        bookingServiceType,
        openBookingModal,
        closeBookingModal,
        isAssessmentOpen,
        openAssessment,
        closeAssessment,
        toast,
        showToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
