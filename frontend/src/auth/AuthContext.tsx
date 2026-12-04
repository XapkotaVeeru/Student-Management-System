import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, refreshSession, saveSession, setSessionExpiredHandler } from "../lib/api";
import { getUserFromToken } from "../lib/jwt";
import type { CurrentUser } from "../lib/jwt";
import { queryClient } from "../lib/queryClient";
import { tokenStore } from "../lib/tokenStore";
import type { LoginResponse } from "../lib/types";
import { useToast } from "../ui/Toast";

type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
    status: AuthStatus;
    user: CurrentUser | null;
    login: (username: string, password: string) => Promise<CurrentUser>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const toast = useToast();
    const [status, setStatus] = useState<AuthStatus>("loading");
    const [user, setUser] = useState<CurrentUser | null>(null);

    // On page load the access token is gone (it lives in memory only),
    // so use the saved refresh token to get a new one.
    useEffect(() => {
        let cancelled = false;

        async function restore() {
            if (!tokenStore.getRefreshToken()) {
                setStatus("anonymous");
                return;
            }

            const result = await refreshSession();
            if (cancelled) return;

            const token = tokenStore.getAccessToken();
            const restored = result === "ok" && token ? getUserFromToken(token) : null;

            if (restored) {
                setUser(restored);
                setStatus("authenticated");
            } else {
                // "rejected" = the saved session is dead. "network" = server unreachable: keep it for later.
                if (result === "rejected") tokenStore.clear();
                setStatus("anonymous");
            }
        }

        void restore();

        return () => {
            cancelled = true;
        };
    }, []);

    // The API client calls this when a session can no longer be refreshed.
    useEffect(() => {
        setSessionExpiredHandler(() => {
            queryClient.clear();
            setUser(null);
            setStatus("anonymous");
            toast.error("Your session has expired. Please log in again.");
        });

        return () => setSessionExpiredHandler(null);
    }, [toast]);

    const login = useCallback(async (username: string, password: string) => {
        const data = await api.post<LoginResponse>("/auth/login", { username, password });

        saveSession(data);

        const current = getUserFromToken(data.accessToken);
        if (!current) {
            tokenStore.clear();
            throw new Error("Login worked, but the session could not be read. Please try again.");
        }

        queryClient.clear(); // never show the previous user's cached data
        setUser(current);
        setStatus("authenticated");

        return current;
    }, []);

    const logout = useCallback(async () => {
        const refreshToken = tokenStore.getRefreshToken();

        // Sign out on this device first, then tell the server (logout needs no login).
        tokenStore.clear();
        queryClient.clear();
        setUser(null);
        setStatus("anonymous");

        if (refreshToken) {
            try {
                await api.post("/auth/logout", { refreshToken });
            } catch {
                // Already signed out here, so a server error does not matter.
            }
        }
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({ status, user, login, logout }),
        [status, user, login, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
    return context;
}