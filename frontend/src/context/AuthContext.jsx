import { createContext, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'swiftparcel_auth';

const getInitialAuth = () => {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        customer: parsed.customer || null,
        token: parsed.token || null,
        role: parsed.role || null
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    customer: null,
    token: null,
    role: null
  };
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);

  const login = ({ customer, token, role }) => {
    const nextAuth = {
      customer: customer || null,
      token: token || null,
      role: role || customer?.role || null
    };
    setAuth(nextAuth);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    } catch {
      // Ignore storage write errors
    }
  };

  const logout = () => {
    const emptyAuth = { customer: null, token: null, role: null };
    setAuth(emptyAuth);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage remove errors
    }
  };

  const value = {
    customer: auth.customer,
    token: auth.token,
    role: auth.role,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
