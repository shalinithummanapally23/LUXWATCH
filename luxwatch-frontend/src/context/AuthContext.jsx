import { createContext, useContext, useEffect, useState } from 'react';
import {
  api,
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredSession,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [isDemoMode, setIsDemoMode] = useState(() => getStoredToken() === 'demo-jwt-token');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && token !== 'demo-jwt-token') {
      api
        .getMe()
        .then((me) => {
          if (me) {
            const normalized = { ...me, token };
            setUser(normalized);
            setStoredSession(token, normalized);
          }
        })
        .catch((err) => {
          if (err?.status === 401 || err?.status === 403) {
            clearStoredSession();
            setUser(null);
            setToken('');
          }
        });
    }
  }, [token]);

  const login = async (role, credentials) => {
    setLoading(true);
    try {
      let data;
      if (role === 'ADMIN') {
        data = await api.adminLogin(credentials);
      } else if (role === 'VENDOR') {
        data = await api.vendorLogin(credentials);
      } else {
        data = await api.customerLogin(credentials);
      }

      const authUser = {
        id: data.id,
        email: data.email,
        fullName: data.fullName,
        role: data.role || role,
        phoneNumber: data.phoneNumber || '',
        address: data.address || '',
      };
      setToken(data.token);
      setUser(authUser);
      setIsDemoMode(false);
      setStoredSession(data.token, authUser);
      return { user: authUser, demo: false };
    } catch (err) {
      if (err.isOffline) {
        if (role === 'ADMIN' && !import.meta.env.DEV) {
          throw new Error('Backend server is unreachable. Admin login requires a live server.');
        }
        const demoUser = {
          id: role === 'ADMIN' ? 99 : role === 'VENDOR' ? 50 : 1,
          email: credentials.email,
          fullName:
            role === 'ADMIN'
              ? 'System Administrator'
              : role === 'VENDOR'
              ? 'Chronos Luxury Boutiques'
              : credentials.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ').toUpperCase() || 'Aarav Mehta',
          role,
          phoneNumber: '+91 98765 43210',
          address: 'Bandra Kurla Complex, Mumbai',
        };
        setToken('demo-jwt-token');
        setUser(demoUser);
        setIsDemoMode(true);
        setStoredSession('demo-jwt-token', demoUser);
        return { user: demoUser, demo: true };
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const registerCustomer = async (formData) => {
    setLoading(true);
    try {
      const data = await api.customerRegister(formData);
      const authUser = {
        id: data.id,
        email: data.email,
        fullName: data.fullName,
        role: data.role || 'CUSTOMER',
        phoneNumber: data.phoneNumber || '',
        address: data.address || '',
      };
      setToken(data.token);
      setUser(authUser);
      setIsDemoMode(false);
      setStoredSession(data.token, authUser);
      return { user: authUser, demo: false };
    } catch (err) {
      if (err.isOffline) {
        if (role === 'ADMIN' && !import.meta.env.DEV) {
          throw new Error('Backend server is unreachable. Admin login requires a live server.');
        }
        const demoUser = {
          id: Math.floor(Math.random() * 900) + 10,
          email: formData.email,
          fullName: formData.fullName,
          role: 'CUSTOMER',
          phoneNumber: formData.phoneNumber || '+91 98765 43210',
          address: formData.address || 'Mumbai, India',
        };
        setToken('demo-jwt-token');
        setUser(demoUser);
        setIsDemoMode(true);
        setStoredSession('demo-jwt-token', demoUser);
        return { user: demoUser, demo: true };
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const applyAsVendor = async (formData) => {
    setLoading(true);
    try {
      const msg = await api.vendorApply(formData);
      return {
        message:
          typeof msg === 'string'
            ? msg
            : 'Vendor application submitted! Once the Admin verifies your account, you will get Vendor Portal access.',
        pendingApproval: true,
      };
    } catch (err) {
      if (err.isOffline) {
        return {
          message:
            'Preview Mode: Vendor application submitted! Admin must approve before Vendor login is enabled.',
          pendingApproval: true,
          demo: true,
        };
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (!token || token === 'demo-jwt-token') return user;
    try {
      const me = await api.getMe();
      setUser(me);
      setStoredSession(token, me);
      return me;
    } catch {
      return user;
    }
  };

  const updateLocalUser = (patch) => {
    setUser((prev) => {
      const next = prev ? { ...prev, ...patch } : null;
      if (next) setStoredSession(token, next);
      return next;
    });
  };

  const logout = () => {
    clearStoredSession();
    setToken('');
    setUser(null);
    setIsDemoMode(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isDemoMode,
        loading,
        login,
        registerCustomer,
        applyAsVendor,
        logout,
        refreshProfile,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
