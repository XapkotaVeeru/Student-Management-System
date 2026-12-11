import { useState } from "react";
import type { ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "./cn";

interface FieldShellProps {
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children: ReactNode;
}

function FieldShell({ label, error, hint, required, children }: FieldShellProps) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-800">
                {label}
                {required && <span className="text-tomato"> *</span>}
            </span>
            {children}
            {hint && !error && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
            {error && <span className="mt-1.5 block text-xs font-medium text-red-700">{error}</span>}
        </label>
    );
}

const inputClasses =
    "block w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-shadow " +
    "placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100 " +
    "disabled:cursor-not-allowed disabled:bg-slate-100";

interface BaseProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    hint?: string;
    required?: boolean;
    disabled?: boolean;
}

interface TextFieldProps extends BaseProps {
    type?: "text" | "email" | "password" | "number" | "date" | "datetime-local";
    placeholder?: string;
    autoComplete?: string;
    min?: number | string;
    max?: number | string;
    step?: number | string;
}

export function TextField({
                              label,
                              value,
                              onChange,
                              error,
                              hint,
                              required,
                              disabled,
                              type = "text",
                              placeholder,
                              autoComplete,
                              min,
                              max,
                              step,
                          }: TextFieldProps) {
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === "password";

    return (
        <FieldShell label={label} error={error} hint={hint} required={required}>
            <div className="relative">
                <input
                    type={isPassword && revealed ? "text" : type}
                    value={value}
                    onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    disabled={disabled}
                    min={min}
                    max={max}
                    step={step}
                    aria-invalid={error ? true : undefined}
                    className={cn(inputClasses, isPassword && "pr-11", error ? "border-tomato" : "border-slate-200")}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setRevealed((current) => !current)}
                        aria-label={revealed ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-ink"
                    >
                        {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                )}
            </div>
        </FieldShell>
    );
}

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectFieldProps extends BaseProps {
    options: SelectOption[];
    placeholder?: string;
}

export function SelectField({
                                label,
                                value,
                                onChange,
                                options,
                                placeholder,
                                error,
                                hint,
                                required,
                                disabled,
                            }: SelectFieldProps) {
    return (
        <FieldShell label={label} error={error} hint={hint} required={required}>
            <select
                value={value}
                onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
                disabled={disabled}
                aria-invalid={error ? true : undefined}
                className={cn(inputClasses, error ? "border-tomato" : "border-slate-200")}
            >
                {placeholder !== undefined && <option value="">{placeholder}</option>}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </FieldShell>
    );
}

interface TextAreaFieldProps extends BaseProps {
    rows?: number;
    placeholder?: string;
}

export function TextAreaField({
                                  label,
                                  value,
                                  onChange,
                                  error,
                                  hint,
                                  required,
                                  disabled,
                                  rows = 3,
                                  placeholder,
                              }: TextAreaFieldProps) {
    return (
        <FieldShell label={label} error={error} hint={hint} required={required}>
            <textarea
                value={value}
                onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
                rows={rows}
                placeholder={placeholder}
                disabled={disabled}
                aria-invalid={error ? true : undefined}
                className={cn(inputClasses, error ? "border-tomato" : "border-slate-200")}
            />
        </FieldShell>
    );
}

// Lays form fields out in one or two columns.
export function FormGrid({ children, columns = 1 }: { children: ReactNode; columns?: 1 | 2 }) {
    return <div className={cn("grid gap-4", columns === 2 ? "sm:grid-cols-2" : "grid-cols-1")}>{children}</div>;
}