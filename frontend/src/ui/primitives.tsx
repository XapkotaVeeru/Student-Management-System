import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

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

const variantClasses: Record<ButtonVariant, string> = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-indigo-600",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus-visible:outline-slate-400",
    danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600",
    ghost: "text-slate-600 hover:bg-slate-100 focus-visible:outline-slate-400",
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: "px-2.5 py-1.5 text-xs",
    md: "px-3.5 py-2 text-sm",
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
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-60",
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

// ---- Badge -------------------------------------------------------------------------

export type BadgeTone = "gray" | "blue" | "green" | "red" | "amber" | "indigo";

const toneClasses: Record<BadgeTone, string> = {
    gray: "bg-slate-100 text-slate-700",
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    amber: "bg-amber-100 text-amber-800",
    indigo: "bg-indigo-100 text-indigo-700",
};

export function Badge({ tone = "gray", children }: { tone?: BadgeTone; children: ReactNode }) {
    return (
        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", toneClasses[tone])}>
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
    return <div className={cn("rounded-xl border border-slate-200 bg-white shadow-sm", className)}>{children}</div>;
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
        <p className="max-w-md text-sm text-red-600">{message}</p>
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
        <div className="py-12 text-center">
        <p className="text-sm font-medium text-slate-700">{title}</p>
    {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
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
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
                <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                </div>
            );
            }