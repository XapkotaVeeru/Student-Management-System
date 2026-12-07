import type { Role } from "./types";

const MS = "http://schemas.microsoft.com/ws/2008/06/identity/claims/";
const SOAP = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/";

export interface CurrentUser {
    id: number;
    username: string;
    role: Role;
}

function decodePayload(token: string): Record<string, unknown> | null {
    try {
        const part = token.split(".")[1];
        const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
        const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return null;
    }
}

// ASP.NET writes these claims under long URLs. The short names are accepted too.
function readClaim(payload: Record<string, unknown>, names: string[]): string | null {
    for (const name of names) {
        const value = payload[name];
        if (typeof value === "string") return value;
    }
    return null;
}

export function getUserFromToken(token: string): CurrentUser | null {
    const payload = decodePayload(token);
    if (!payload) return null;

    const id = readClaim(payload, ["nameid", SOAP + "nameidentifier", MS + "nameidentifier"]);
    const username = readClaim(payload, ["unique_name", SOAP + "name", MS + "name"]);
    const role = readClaim(payload, ["role", MS + "role"]);

    if (!id || !username || !role) return null;

    return { id: Number(id), username, role: role as Role };
}