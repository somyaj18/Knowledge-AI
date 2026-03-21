"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "./api";

interface User {
    id: number;
    name: string;
    email: string;
    created_at: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setToken(storedToken);
            fetchUser(storedToken);
        } else {
            setIsLoading(false);
        }
    }, []);

    const fetchUser = async (t: string) => {
        try {
            const res = await api.get("/auth/me", {
                headers: { Authorization: `Bearer ${t}` },
            });
            setUser(res.data);
        } catch {
            localStorage.removeItem("token");
            setToken(null);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        const res = await api.post("/auth/login", { email, password });
        const newToken = res.data.access_token;
        localStorage.setItem("token", newToken);
        setToken(newToken);
        await fetchUser(newToken);
    };

    const register = async (name: string, email: string, password: string) => {
        await api.post("/auth/register", { name, email, password });
        await login(email, password);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within AuthProvider");
    return context;
}
