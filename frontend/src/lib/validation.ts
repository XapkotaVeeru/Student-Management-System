// Client-side checks that mirror the server rules, so people get instant feedback.
// The server still checks everything again.

export function requiredError(value: string, label: string): string | undefined {
    return value.trim() ? undefined : `${label} is required`;
}

export function emailError(value: string): string | undefined {
    if (!value.trim()) return "Email is required";
    if (!/^\S+@\S+\.\S+$/.test(value.trim())) return "Enter a valid email address";
    return undefined;
}

export function usernameError(value: string): string | undefined {
    const text = value.trim();
    if (!text) return "Username is required";
    if (text.length < 3 || text.length > 50) return "Username must be 3 to 50 characters";
    return undefined;
}

export function passwordError(value: string): string | undefined {
    if (!value) return "Password is required";
    if (value.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(value)) return "Password must contain an uppercase letter";
    if (!/[a-z]/.test(value)) return "Password must contain a lowercase letter";
    if (!/[0-9]/.test(value)) return "Password must contain a number";
    return undefined;
}

export function firstError(...errors: Array<string | undefined>): string | undefined {
    return errors.find((error) => error !== undefined);
}