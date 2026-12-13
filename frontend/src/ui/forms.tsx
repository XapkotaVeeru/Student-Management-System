import { useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ChevronDown, CircleAlert, Eye, EyeOff } from "lucide-react";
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
            <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                {label}
                {required && <span className="text-tomato"> *</span>}
            </span>
            {children}
            {hint && !error && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
            {error && (
                <motion.span
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
                >
                    <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                    {error}
                </motion.span>
            )}
        </label>
    );
}

const inputClasses =
    "block h-10 w-full rounded-control border bg-surface px-3.5 text-sm text-slate-900 shadow-[0_1px_2px_0_rgb(15_20_50/0.04)] transition-[border-color,box-shadow] " +
    "placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 " +
    "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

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
    // A small icon inside the left edge of the field.
    icon?: ReactNode;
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
                              icon,
                          }: TextFieldProps) {
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === "password";

    return (
        <FieldShell label={label} error={error} hint={hint} required={required}>
            <div className="relative">
                {icon && (
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 [&>svg]:h-4 [&>svg]:w-4">
                        {icon}
                    </span>
                )}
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
                    className={cn(
                        inputClasses,
                        icon ? "pl-10" : undefined,
                        isPassword && "pr-11",
                        error ? "border-tomato focus:border-tomato focus:ring-tomato/15" : "border-slate-200",
                    )}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setRevealed((current) => !current)}
                        aria-label={revealed ? "Hide password" : "Show password"}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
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
            <div className="relative">
                <select
                    value={value}
                    onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
                    disabled={disabled}
                    aria-invalid={error ? true : undefined}
                    className={cn(
                        inputClasses,
                        "cursor-pointer appearance-none pr-9",
                        error ? "border-tomato focus:border-tomato focus:ring-tomato/15" : "border-slate-200",
                    )}
                >
                    {placeholder !== undefined && <option value="">{placeholder}</option>}
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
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
                className={cn(
                    inputClasses,
                    "h-auto py-2.5",
                    error ? "border-tomato focus:border-tomato focus:ring-tomato/15" : "border-slate-200",
                )}
            />
        </FieldShell>
    );
}

// Lays form fields out in one or two columns.
export function FormGrid({ children, columns = 1 }: { children: ReactNode; columns?: 1 | 2 }) {
    return <div className={cn("grid gap-4", columns === 2 ? "sm:grid-cols-2" : "grid-cols-1")}>{children}</div>;
}

// ---- Password strength -------------------------------------------------------------
// Four segments that fill as the password meets the rules (8+ characters, upper, lower, number).

export function PasswordStrength({ value }: { value: string }) {
    const checks = [
        value.length >= 8,
        /[A-Z]/.test(value),
        /[a-z]/.test(value),
        /\d/.test(value),
    ];
    const score = checks.filter(Boolean).length;
    const labels = ["Enter a password", "Too weak", "Getting there", "Almost there", "Strong"];
    const fills = ["", "bg-tomato", "bg-sun", "bg-sun", "bg-leaf"];

    return (
        <div className="-mt-1" aria-live="polite">
            <div className="flex gap-1.5" aria-hidden="true">
                {checks.map((_, index) => (
                    <span key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <motion.span
                            className={cn("block h-full rounded-full", fills[score])}
                            initial={false}
                            animate={{ width: index < score ? "100%" : "0%" }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                        />
                    </span>
                ))}
            </div>
            <p className={cn("mt-1.5 text-xs", score === 4 ? "font-medium text-slate-700" : "text-slate-500")}>
                {value ? labels[score] : labels[0]}
            </p>
        </div>
    );
}
