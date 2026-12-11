import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

// ---- Crest (the school mark) --------------------------------------------------------

export function Crest({ className }: { className?: string }) {
    return (
        <svg className={className ?? "h-8 w-8"} viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.5" />
            <path
                d="M8 12.5 16 9l8 3.5-8 3.5-8-3.5Z M11.5 15v4c0 1.4 2 2.5 4.5 2.5s4.5-1.1 4.5-2.5v-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
        </svg>
    );
}

// ---- Spinner -----------------------------------------------------------------------

export function Spinner({ className }: { className?: string }) {
    return (
        <svg className={cn("animate-spin", className ?? "h-5 w-5")} viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
    );
}

// ---- Button ------------------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

// Primary and danger have a flat "lip" underneath that flattens when pressed.
const variantClasses: Record<ButtonVariant, string> = {
    primary:
        "bg-indigo-600 text-white shadow-[0_2px_0_0_var(--color-indigo-800)] hover:bg-indigo-700 active:translate-y-px active:shadow-none",
    secondary: "border border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50",
    danger: "bg-pen text-white shadow-[0_2px_0_0_#8f241c] hover:bg-red-700 active:translate-y-px active:shadow-none",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: "px-2.5 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
};

export function Button({
                           variant = "primary",
                           size = "md",
                           loading = false,
                           disabled,
                           className,
                           children,
                           type = "button",
                           ...rest
                       }: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={cn(
                "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors",
                "disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
                variantClasses[variant],
                sizeClasses[size],
                className,
            )}
            {...rest}
        >
            {loading && <Spinner className="h-4 w-4" />}
            {children}
        </button>
    );
}

// ---- Badge (a small stamp) ---------------------------------------------------------

export type BadgeTone = "gray" | "blue" | "green" | "red" | "amber" | "indigo";

const toneClasses: Record<BadgeTone, string> = {
    gray: "border-slate-300 bg-slate-100 text-slate-700",
    blue: "border-sky-200 bg-sky-50 text-sky-800",
    green: "border-indigo-200 bg-indigo-50 text-indigo-800",
    red: "border-red-200 bg-red-50 text-red-700",
    amber: "border-amber-300 bg-highlight/40 text-slate-900",
    indigo: "border-indigo-300 bg-indigo-100 text-indigo-800",
};

export function Badge({ tone = "gray", children }: { tone?: BadgeTone; children: ReactNode }) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                toneClasses[tone],
            )}
        >
            {children}
        </span>
    );
}

// One place that decides the colour of every status word in the app.
export function statusTone(status: string): BadgeTone {
    switch (status) {
        case "Approved":
        case "Completed":
            return "green";
        case "Submitted":
            return "blue";
        case "Rejected":
            return "red";
        case "Pending":
            return "amber";
        default:
            return "gray"; // Draft and anything else
    }
}

export function ActiveBadge({ active }: { active: boolean }) {
    return <Badge tone={active ? "green" : "gray"}>{active ? "Active" : "Inactive"}</Badge>;
}

// ---- Card --------------------------------------------------------------------------

export function Card({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn("rounded-lg border border-slate-200 bg-white", className)}>{children}</div>;
}

// ---- States ------------------------------------------------------------------------

export function LoadingBlock({ label = "Loading..." }: { label?: string }) {
    return (
        <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
            <Spinner />
            {label}
        </div>
    );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
    return (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="max-w-md text-sm text-pen">{message}</p>
            {onRetry && (
                <Button variant="secondary" size="sm" onClick={onRetry}>
                    Try again
                </Button>
            )}
        </div>
    );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
    return (
        <div className="flex flex-col items-center py-12 text-center">
            <svg className="h-12 w-12 text-slate-300" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path
                    d="M8 12c5-2 11-2 16 2 5-4 11-4 16-2v24c-5-2-11-2-16 2-5-4-11-4-16-2V12Z M24 14v24"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
            </svg>
            <p className="mt-3 text-sm font-medium text-slate-800">{title}</p>
            {hint && <p className="mt-1 max-w-sm text-sm text-slate-500">{hint}</p>}
        </div>
    );
}

// ---- Page header -------------------------------------------------------------------

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
                <h1 className="text-3xl text-slate-900">{title}</h1>
                {subtitle && <p className="mt-1 max-w-xl text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

// ---- Greeting (top of the dashboards) ----------------------------------------------

export function Greeting({ name, subtitle }: { name: string; subtitle?: string }) {
    const now = new Date();
    const hour = now.getHours();
    const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const today = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(now);

    return (
        <div className="mb-8">
            <p className="text-sm text-slate-500">{today}</p>
            <h1 className="mt-1 text-4xl text-slate-900">
                {part}, {name}.
            </h1>
            {subtitle && <p className="mt-2 text-sm text-slate-600">{subtitle}</p>}
        </div>
    );
}