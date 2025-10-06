import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // disconnected, connecting, connected, error
  const [domainInfo, setDomainInfo] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('ad-token');
      if (token) {
        // Validate token with backend
        const response = await axios.get(`${API}/auth/validate`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(response.data.user);
        setIsAuthenticated(true);
        setDomainInfo(response.data.domainInfo);
        setConnectionStatus('connected');
      }
    } catch (error) {
      localStorage.removeItem('ad-token');
      setConnectionStatus('disconnected');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      setIsLoading(true);
      setConnectionStatus('connecting');
      
      const response = await axios.post(`${API}/auth/login`, credentials);
      const { token, user: userData, domainInfo: domain } = response.data;
      
      localStorage.setItem('ad-token', token);
      setUser(userData);
      setIsAuthenticated(true);
      setDomainInfo(domain);
      setConnectionStatus('connected');
      
      return { success: true };
    } catch (error) {
      setConnectionStatus('error');
      return { 
        success: false, 
        error: error.response?.data?.message || 'Échec de la connexion au domaine' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('ad-token');
    setUser(null);
    setIsAuthenticated(false);
    setDomainInfo(null);
    setConnectionStatus('disconnected');
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    connectionStatus,
    domainInfo,
    login,
    logout,
    checkAuthStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};