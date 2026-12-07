// Plain-text name for dialogs and toasts. Falls back (for example to the student number) when no name is set yet.
export function displayName(first: string, last: string, fallback: string): string {
    const name = `${first} ${last}`.trim();
    return name || fallback;
}
