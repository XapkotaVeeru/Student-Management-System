// Checks for mark values. The database keeps marks with up to 2 decimals and a maximum of 999.99.

const TWO_DECIMALS = /^\d+(\.\d{1,2})?$/;

export function maxMarksError(max: string): string | undefined {
    const text = max.trim();
    if (!text) return "Maximum marks is required";

    const value = Number(text);
    if (!Number.isFinite(value)) return "Enter a number";
    if (value <= 0) return "Maximum marks must be greater than 0";
    if (value > 999.99) return "Maximum marks cannot be more than 999.99";
    if (!TWO_DECIMALS.test(text)) return "Use at most 2 decimal places";
    return undefined;
}

export function marksObtainedError(obtained: string, max: string): string | undefined {
    const text = obtained.trim();
    if (!text) return "Marks obtained is required";

    const value = Number(text);
    if (!Number.isFinite(value)) return "Enter a number";
    if (value < 0) return "Marks cannot be negative";
    if (!TWO_DECIMALS.test(text)) return "Use at most 2 decimal places";

    if (maxMarksError(max) === undefined && value > Number(max)) {
        return "Marks obtained cannot exceed the maximum marks";
    }
    return undefined;
}
