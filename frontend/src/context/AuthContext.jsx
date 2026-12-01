import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services';
import toast from 'react-hot-toast';
import GuestUpgradeModal from '../components/common/GuestUpgradeModal';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [guestModal, setGuestModal] = useState({ isOpen: false, featureName: '' });

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('edunexa_token');
      const savedUser = localStorage.getItem('edunexa_user');
      const savedDark = localStorage.getItem('edunexa_dark') === 'true';

      setDarkMode(savedDark);
      if (savedDark) document.documentElement.classList.add('dark');

      if (token && savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setUser(parsed);

          if (parsed?.isGuest || parsed?.role === 'guest') {
            const { data } = await authService.getGuestMe();
            if (data?.isGuest && data?.user) {
              setUser(data.user);
              localStorage.setItem('edunexa_user', JSON.stringify(data.user));
            } else {
              localStorage.removeItem('edunexa_token');
              localStorage.removeItem('edunexa_user');
              setUser(null);
            }
          } else {
            const { data } = await authService.getMe();
            if (data?.user?.isEmailVerified) {
              setUser(data.user);
              localStorage.setItem('edunexa_user', JSON.stringify(data.user));
            } else {
              // Unverified user token should not persist
              localStorage.removeItem('edunexa_token');
              localStorage.removeItem('edunexa_user');
              setUser(null);
            }
          }
        } catch {
          localStorage.removeItem('edunexa_token');
          localStorage.removeItem('edunexa_user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  // Step 1 of Login (Credentials Check)
  const login = useCallback(async (email, password) => {
    const { data } = await authService.login({ email, password });
    // Dev mode or future direct auth: token returned immediately without 2FA
    if (data?.token && data?.user) {
      localStorage.setItem('edunexa_token', data.token);
      localStorage.setItem('edunexa_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  }, []);

  // Step 2 of Login (OTP Verification -> Issue Session)
  const verifyLoginOtp = useCallback(async ({ email, otp, tempToken }) => {
    const { data } = await authService.verifyLoginOtp({ email, otp, tempToken });
    if (data?.token && data?.user) {
      localStorage.setItem('edunexa_token', data.token);
      localStorage.setItem('edunexa_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  }, []);

  // Registration
  const register = useCallback(async (formData) => {
    const { data } = await authService.register(formData);
    if (data?.token && data?.user) {
      localStorage.setItem('edunexa_token', data.token);
      localStorage.setItem('edunexa_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  }, []);

  // Email Verification via OTP
  const verifyEmailOtp = useCallback(async ({ email, otp }) => {
    const { data } = await authService.verifyEmailOtp({ email, otp });
    if (data?.token && data?.user) {
      localStorage.setItem('edunexa_token', data.token);
      localStorage.setItem('edunexa_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  }, []);

  // Resend OTP
  const resendOtp = useCallback(async ({ email, purpose }) => {
    const { data } = await authService.resendOtp({ email, purpose });
    return data;
  }, []);

  // Continue as Guest (server-authorized temporary guest session)
  const continueAsGuest = useCallback(async () => {
    const { data } = await authService.guestSession();
    if (data?.token && data?.user) {
      localStorage.setItem('edunexa_token', data.token);
      localStorage.setItem('edunexa_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  }, []);

  const openGuestUpgradeModal = useCallback((featureName = '') => {
    setGuestModal({ isOpen: true, featureName });
  }, []);

  const closeGuestUpgradeModal = useCallback(() => {
    setGuestModal({ isOpen: false, featureName: '' });
  }, []);

  const logout = useCallback(async () => {
    const currentlyGuest = user?.role === 'guest' || user?.isGuest;
    if (!currentlyGuest) {
      try { await authService.logout(); } catch {}
    }
    localStorage.removeItem('edunexa_token');
    localStorage.removeItem('edunexa_user');
    setUser(null);
    toast.success(currentlyGuest ? 'Exited guest mode' : 'Logged out successfully');
    window.location.href = '/login';
  }, [user]);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('edunexa_user', JSON.stringify(updatedUser));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      localStorage.setItem('edunexa_dark', String(next));
      return next;
    });
  }, []);

  const isGuest = !!user && (user.role === 'guest' || user.isGuest === true);
  const isAuthenticated = !!user && !isGuest && user.isEmailVerified !== false;
  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isGuest,
        isStudent,
        isTeacher,
        isAdmin,
        login,
        verifyLoginOtp,
        register,
        verifyEmailOtp,
        resendOtp,
        continueAsGuest,
        openGuestUpgradeModal,
        closeGuestUpgradeModal,
        logout,
        updateUser,
        darkMode,
        toggleDarkMode,
      }}
    >
      {children}
      <GuestUpgradeModal
        isOpen={guestModal.isOpen}
        featureName={guestModal.featureName}
        onClose={closeGuestUpgradeModal}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
