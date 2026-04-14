import React, { createContext, useState, useContext, useEffect } from 'react';
import { localApi } from '@/api/localClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [appPublicSettings, setAppPublicSettings] = useState({ localMode: true });

  useEffect(() => {
    (async () => {
      try {
        setIsLoadingAuth(true);
        const currentUser = await localApi.auth.me();
        setUser(currentUser);
        setIsAuthenticated(true);
      } catch (error) {
        setAuthError({ type: 'unknown', message: error.message || 'Local auth failed' });
      } finally {
        setIsLoadingAuth(false);
      }
    })();
  }, []);

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localApi.auth.logout();
  };

  const navigateToLogin = () => {
    localApi.auth.redirectToLogin(window.location.href);
  };

  const checkAppState = async () => {
    const currentUser = await localApi.auth.me();
    setUser(currentUser);
    setIsAuthenticated(true);
    setAppPublicSettings({ localMode: true });
    setAuthError(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      logout,
      navigateToLogin,
      checkAppState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
