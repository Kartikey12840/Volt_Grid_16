import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch, setStoredAuthToken } from '../services/apiClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshAdminData = useCallback(async (userObj) => {
    const active = userObj || currentUser;
    if (!active || active.role !== 'admin') return;
    try {
      const data = await apiFetch('/api/admin?resource=overview');
      if (data.users) setUsers(data.users);
      if (data.logs) setActivityLogs(data.logs);
    } catch (err) {
      console.warn('Admin overview fetch skipped:', err.message);
    }
  }, [currentUser]);

  // Restore session from HttpOnly cookie / token on boot
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await apiFetch('/api/auth');
        if (!mounted) return;
        setCurrentUser(data?.user || null);
        if (data?.user?.role === 'admin') {
          await refreshAdminData(data.user);
        }
      } catch {
        if (mounted) setCurrentUser(null);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const logActivity = (action, details, user = currentUser) => {
    const newLog = {
      id: `log-${Date.now()}`,
      userId: user?.id || 'guest',
      userName: user?.name || 'Guest User',
      action,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  const login = async (email, password) => {
    const data = await apiFetch('/api/auth?action=login', {
      method: 'POST',
      body: JSON.stringify({ action: 'login', email, password })
    });
    if (data.token) setStoredAuthToken(data.token);
    setCurrentUser(data.user);
    if (data.user?.role === 'admin') {
      await refreshAdminData(data.user);
    }
    return data.user;
  };

  const quickLogin = async (role = 'user') => {
    const creds =
      role === 'admin'
        ? { email: 'admin@voltgrid.ai', password: 'admin123' }
        : { email: 'planner@voltgrid.ai', password: 'planner123' };
    return await login(creds.email, creds.password);
  };

  const register = async ({ name, email, password, organization = 'Urban Planning Council', title = 'Infrastructure Specialist' }) => {
    const data = await apiFetch('/api/auth?action=register', {
      method: 'POST',
      body: JSON.stringify({ action: 'register', name, email, password, organization, title })
    });
    if (data.token) setStoredAuthToken(data.token);
    setCurrentUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await apiFetch('/api/auth?action=logout', {
        method: 'POST',
        body: JSON.stringify({ action: 'logout' })
      });
    } catch {
      // ignore network error during logout
    }
    setStoredAuthToken('');
    setCurrentUser(null);
    setUsers([]);
    setActivityLogs([]);
  };

  const updateUserRole = async (userId, newRole) => {
    await apiFetch('/api/admin', {
      method: 'PATCH',
      body: JSON.stringify({ userId, role: newRole })
    });
    setUsers(prev => prev.map(u => (u.id === userId ? { ...u, role: newRole } : u)));
    if (currentUser?.id === userId) {
      setCurrentUser(prev => ({ ...prev, role: newRole }));
    }
  };

  const deleteUser = async (userId) => {
    await apiFetch(`/api/admin?userId=${encodeURIComponent(userId)}`, {
      method: 'DELETE'
    });
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  const updateProfile = (updates) => {
    if (!currentUser) return;
    setCurrentUser(prev => ({ ...prev, ...updates }));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        isAuthenticated: !!currentUser,
        isAdmin: currentUser?.role === 'admin',
        users,
        activityLogs,
        refreshAdminData,
        login,
        quickLogin,
        register,
        logout,
        updateUserRole,
        deleteUser,
        logActivity,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
