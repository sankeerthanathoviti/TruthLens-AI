import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

interface User {
  email: string;
  name: string;
  role: string;  // Admin, Analyst, Viewer
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAnalyst: boolean;
  loading: boolean;
  theme: 'dark' | 'light';
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, role: string) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<string>;
  toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load token, user state, and theme on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('truthlens_token');
    const savedUser = localStorage.getItem('truthlens_user');
    const savedTheme = localStorage.getItem('truthlens_theme') as 'dark' | 'light' | null;

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    
    // Set theme
    const activeTheme = savedTheme || 'dark';
    setTheme(activeTheme);
    if (activeTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const { access_token, role, name } = response.data;
    const userData: User = { email, name, role };

    localStorage.setItem('truthlens_token', access_token);
    localStorage.setItem('truthlens_user', JSON.stringify(userData));

    setToken(access_token);
    setUser(userData);
  };

  const register = async (email: string, password: string, fullName: string, role: string) => {
    await api.post('/auth/register', {
      email,
      password,
      full_name: fullName,
      role
    });
  };

  const logout = () => {
    localStorage.removeItem('truthlens_token');
    localStorage.removeItem('truthlens_user');
    setToken(null);
    setUser(null);
  };

  const forgotPassword = async (email: string): Promise<string> => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data.message;
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('truthlens_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const isAuthenticated = !!token;
  const isAdmin = user?.role === 'Admin';
  const isAnalyst = user?.role === 'Admin' || user?.role === 'Analyst';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        isAnalyst,
        loading,
        theme,
        login,
        register,
        logout,
        forgotPassword,
        toggleTheme
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
