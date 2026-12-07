// Small form checks that are shared by several screens (they mirror the server rules).

export function maxLengthError(value: string, label: string, max: number): string | undefined {
    return value.trim().length > max ? `${label} must be at most ${max} characters` : undefined;
}

// Used when only changed fields are sent: a field may stay as it was (even if empty),
// but it cannot be changed to blank.
export function changedBlankError(value: string, original: string, label: string): string | undefined {
    if (value.trim() === original.trim()) return undefined;
    return value.trim() ? undefined : `${label} cannot be blank`;
}

// Today as "yyyy-mm-dd" (local time), for the max of <input type="date">.
export function todayInput(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// value is "yyyy-mm-dd" from <input type="date">.
export function dateOfBirthError(value: string): string | undefined {
    if (!value) return "Date of birth is required";
    if (Number.isNaN(new Date(`${value}T00:00:00`).getTime())) return "Enter a valid date";
    if (value <= "1900-01-01") return "Enter a valid date of birth";
    if (value >= todayInput()) return "Date of birth must be in the past";
    return undefined;
}
