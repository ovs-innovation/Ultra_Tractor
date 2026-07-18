'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const ALLOWED_ADMIN_ROLES = ['Super Admin', 'Admin', 'Editor', 'Sales Executive', 'Content Manager'];

export const AuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check initial state
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        if (!token) {
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_URL}/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const json = await res.json();
          if (json.success && ALLOWED_ADMIN_ROLES.includes(json.data.role)) {
            setAdminUser(json.data);
          } else {
            localStorage.removeItem('adminToken');
          }
        } else {
          localStorage.removeItem('adminToken');
        }
      } catch (err) {
        console.error('Failed checking admin auth:', err);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      const userRole = data.data.user.role;
      if (!ALLOWED_ADMIN_ROLES.includes(userRole)) {
        throw new Error('Access denied. Regular user accounts are not authorized to view the admin console.');
      }

      localStorage.setItem('adminToken', data.data.token);
      setAdminUser(data.data.user);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider value={{ adminUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
