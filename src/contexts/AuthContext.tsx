import { createContext, useContext, useState, type ReactNode } from 'react';
import type { User, LoginRequest, RegisterRequest, AuthResponse, ApiError } from '../types';
import request, { setToken, removeToken } from '../utils/request';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_KEY = 'blog_user';

function saveUser(user: User) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function getSavedUser(): User | null {
  const saved = localStorage.getItem(USER_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  }
  return null;
}

function clearUser() {
  localStorage.removeItem(USER_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getSavedUser);
  const [loading] = useState(false);

  const login = async (data: LoginRequest) => {
    const response = await request.post<AuthResponse>('/auth/login', data);
    const { token, user: loggedInUser } = response.data;
    setToken(token);
    saveUser(loggedInUser);
    setUser(loggedInUser);
  };

  const register = async (data: RegisterRequest) => {
    const response = await request.post<AuthResponse>('/auth/register', data);
    const { token, user: registeredUser } = response.data;
    setToken(token);
    saveUser(registeredUser);
    setUser(registeredUser);
  };

  const logout = () => {
    removeToken();
    clearUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export type { AuthContextType, ApiError };
