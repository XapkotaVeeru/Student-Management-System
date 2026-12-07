import { tokenStore } from "./tokenStore";
import type { ApiResponse, LoginResponse } from "./types";

const API_URL: string = import.meta.env.VITE_API_URL ?? "";

if (!API_URL) {
    throw new Error("VITE_API_URL is not set. Copy .env.example to .env.");
}

const BASE = `${API_URL.replace(/\/+$/, "")}/api`;

export type Params = Record<string, string | number | boolean | null | undefined>;

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

export function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Something went wrong";
}

// ---- session handling ---------------------------------------------------------

let sessionExpiredHandler: (() => void) | null = null;

// The auth context registers a function here that sends the user to the login page.
export function setSessionExpiredHandler(handler: (() => void) | null) {
    sessionExpiredHandler = handler;
}

export function saveSession(data: LoginResponse) {
    tokenStore.setAccessToken(data.accessToken);
    tokenStore.setRefreshToken(data.refreshToken);
}

function endSession() {
    tokenStore.clear();
    sessionExpiredHandler?.();
}

// "ok" = new tokens saved, "rejected" = the server refused (session is over),
// "network" = could not reach the server (keep the tokens and try again later).
type RefreshResult = "ok" | "rejected" | "network";

let refreshInFlight: Promise<RefreshResult> | null = null;

// Shared, so two callers never refresh at the same time.
export function refreshSession(): Promise<RefreshResult> {
    if (!refreshInFlight) {
        refreshInFlight = doRefresh().finally(() => {
            refreshInFlight = null;
        });
    }
    return refreshInFlight;
}

async function doRefresh(): Promise<RefreshResult> {
    const refreshToken = tokenStore.getRefreshToken();
    if (!refreshToken) return "rejected";

    try {
        const res = await fetch(`${BASE}/auth/refresh-token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
        });

        const body = (await readBody(res)) as ApiResponse<LoginResponse> | null;

        if (!res.ok || !body || !body.status || !body.data) {
            return "rejected";
        }

        saveSession(body.data); // rotation: always keep the NEW refresh token
        return "ok";
    } catch {
        return "network";
    }
}

// ---- requests -------------------------------------------------------------------

export function buildQuery(params?: Params): string {
    if (!params) return "";

    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") continue;
        search.set(key, String(value));
    }

    const text = search.toString();
    return text ? `?${text}` : "";
}

async function send(path: string, init: RequestInit): Promise<Response> {
    const headers = new Headers(init.headers);

    if (init.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const token = tokenStore.getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    try {
        return await fetch(`${BASE}${path}`, { ...init, headers });
    } catch {
        throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
    }
}

interface ErrorBody {
    message?: string;
    title?: string;
}

async function readBody(response: Response): Promise<(Partial<ApiResponse<unknown>> & ErrorBody) | null> {
    try {
        return await response.json();
    } catch {
        return null; // empty or non-JSON body
    }
}

function friendlyMessage(status: number, body: ErrorBody | null): string {
    if (body?.message) return body.message;
    if (status === 401) return "Your session has expired. Please log in again.";
    if (status === 403) return "You do not have permission to do this.";
    if (status === 404) return "Not found.";
    if (status === 409) return "This conflicts with existing data.";
    if (status === 429) return "Too many attempts. Please wait a moment and try again.";
    if (status >= 500) return "Something went wrong on the server. Please try again.";
    if (body?.title) return body.title;
    return `Request failed (${status})`;
}

function isAuthCall(path: string): boolean {
    return path.startsWith("/auth/login") || path.startsWith("/auth/refresh-token");
}

async function request<T>(method: string, path: string, payload?: unknown): Promise<T> {
    const init: RequestInit = {
        method,
        body: payload === undefined ? undefined : JSON.stringify(payload),
    };

    let response = await send(path, init);

    // Expired access token: refresh once, then retry the same request.
    if (response.status === 401 && !isAuthCall(path)) {
        const result = await refreshSession();

        if (result === "ok") {
            response = await send(path, init);
            if (response.status === 401) endSession();
        } else if (result === "rejected") {
            endSession();
        }
    }

    const body = await readBody(response);

    if (!response.ok || body?.status === false) {
        throw new ApiError(friendlyMessage(response.status, body), response.status);
    }

    return body?.data as T;
}

export const api = {
    get: <T>(path: string, params?: Params) => request<T>("GET", path + buildQuery(params)),
    post: <T>(path: string, payload?: unknown) => request<T>("POST", path, payload),
    put: <T>(path: string, payload?: unknown) => request<T>("PUT", path, payload),
    del: <T>(path: string) => request<T>("DELETE", path),
};