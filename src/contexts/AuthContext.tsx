import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { AUTH_EXPIRED_EVENT } from '../utils/api';
import { User, AuthResponse } from '../types';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (username: string, email: string, password: string) => Promise<void>;
    establishSession: (token: string, userData: User) => void;
    logout: () => void;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchCurrentUser = useCallback(async () => {
        try {
            const response = await api.get<User>('/auth/me');
            setUser(response.data);
        } catch {
            localStorage.removeItem('token');
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchCurrentUser();
        } else {
            setLoading(false);
        }
    }, [fetchCurrentUser]);

    useEffect(() => {
        const handleAuthExpired = () => {
            setUser(null);
            setLoading(false);
        };
        window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
        return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    }, []);

    const login = async (email: string, password: string) => {
        const response = await api.post<AuthResponse>('/auth/login', { email, password });
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
    };

    const signup = async (username: string, email: string, password: string) => {
        const response = await api.post<AuthResponse>('/auth/signup', { username, email, password });
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
    };

    const establishSession = useCallback((token: string, userData: User) => {
        localStorage.setItem('token', token);
        setUser(userData);
        setLoading(false);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        setUser(null);
    }, []);

    const updateUser = useCallback((updatedUser: User) => {
        setUser(updatedUser);
    }, []);

    return (
        <AuthContext.Provider
            value={{ user, loading, login, signup, establishSession, logout, updateUser }}
        >
            {children}
        </AuthContext.Provider>
    );
};
