export const PASS_PERCENT = 40;

export function formatDate(iso: string | null | undefined): string {
    if (!iso) return "-";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(iso: string | null | undefined): string {
    if (!iso) return "-";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function percent(obtained: number, max: number): number {
    if (!max) return 0;
    return Math.round((obtained / max) * 1000) / 10;
}

export function fullName(first: string, last: string): string {
    const name = `${first} ${last}`.trim();
    return name || "-";
}

// <input type="datetime-local"> value ("2026-12-01T09:00", local time) -> UTC ISO string ending in Z
export function localInputToIso(value: string): string {
    return new Date(value).toISOString();
}

// UTC ISO string -> value for <input type="datetime-local"> (shown in local time)
export function isoToLocalInput(iso: string): string {
    const date = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// "2010-05-15T00:00:00" -> "2010-05-15" (for <input type="date">)
export function isoToDateInput(iso: string | null | undefined): string {
    return iso ? iso.slice(0, 10) : "";
}