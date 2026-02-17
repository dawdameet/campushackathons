import { api } from '@/constants/api';
import React, { createContext, useCallback, useContext, useState } from 'react';

interface User {
    id: string;
    name: string;
    email: string;
    role: 'student' | 'club' | 'admin';
    sapId?: string;
    collegeId?: string;
    club?: {
        id: string;
        name: string;
        status: string;
    };
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    register: (data: any) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: false,
    login: async () => ({ success: false }),
    register: async () => ({ success: false }),
    logout: () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const login = useCallback(async (email: string, password: string) => {
        setIsLoading(true);
        try {
            const res = await fetch(api.auth.login, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (!res.ok) {
                return { success: false, error: data.error || 'Login failed' };
            }
            setUser(data);
            return { success: true };
        } catch (err: any) {
            return { success: false, error: 'Network error. Is the server running?' };
        } finally {
            setIsLoading(false);
        }
    }, []);

    const register = useCallback(async (formData: any) => {
        setIsLoading(true);
        try {
            const res = await fetch(api.auth.register, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) {
                return { success: false, error: data.error || 'Registration failed' };
            }
            setUser(data);
            return { success: true };
        } catch (err: any) {
            return { success: false, error: 'Network error. Is the server running?' };
        } finally {
            setIsLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
