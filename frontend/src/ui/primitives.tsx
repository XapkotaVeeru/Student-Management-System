import { useEffect, useRef, useState } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { animate, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "./cn";

// ---- Logo (circle, square, triangle) -----------------------------------------------

export function Logo({ className }: { className?: string }) {
    return (
        <svg className={className ?? "h-9 w-9"} viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="#ffc21a" />
            <rect x="19" y="2" width="15" height="15" rx="2" fill="#5f76fa" />
            <path d="M18 20 29 34H7L18 20Z" fill="#ec4b35" />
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

export function Skeleton({ className }: { className?: string }) {
    return <div className={cn("skeleton", className)} />;
}

// ---- Button ------------------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

// Primary and danger sit on a solid "lip" that flattens when the button is pressed.
const variantClasses: Record<ButtonVariant, string> = {
    primary:
        "bg-indigo-600 text-white shadow-[0_3px_0_0_var(--color-indigo-900)] hover:-translate-y-px hover:bg-indigo-500 active:translate-y-0.5 active:shadow-none",
    secondary:
        "border-2 border-slate-200 bg-white text-slate-800 hover:border-ink hover:bg-white active:translate-y-px",
    danger: "bg-tomato text-white shadow-[0_3px_0_0_#9c2a1a] hover:-translate-y-px hover:bg-red-700 active:translate-y-0.5 active:shadow-none",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-ink",
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4.5 py-2.5 text-sm",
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
                "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150",
                "disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:translate-y-0",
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
    blue: "bg-sky-100 text-sky-900",
    green: "bg-indigo-100 text-indigo-800",
    red: "bg-red-100 text-red-700",
    amber: "bg-sun-soft text-[#6b4a00]",
    indigo: "bg-indigo-600 text-white",
};

export function Badge({ tone = "gray", children }: { tone?: BadgeTone; children: ReactNode }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                toneClasses[tone],
            )}
        >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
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
    return (
        <div
            className={cn(
                "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_0_0_rgb(17_22_51/0.04),0_8px_24px_-12px_rgb(17_22_51/0.12)]",
                className,
            )}
        >
            {children}
        </div>
    );
}

// ---- Number that counts up ---------------------------------------------------------

export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const previous = useRef(0);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
            node.textContent = String(value);
            previous.current = value;
            return;
        }

        const controls = animate(previous.current, value, {
            duration: 0.9,
            ease: "easeOut",
            onUpdate: (latest: number) => {
                node.textContent = String(Math.round(latest));
            },
        });
        previous.current = value;
        return () => controls.stop();
    }, [value]);

    return (
        <span ref={ref} className={className}>
            {value}
        </span>
    );
}

// ---- Progress ring (used for marks and averages) -----------------------------------

interface ProgressRingProps {
    value: number; // 0 to 100
    size?: number;
    stroke?: number;
    failed?: boolean;
    label?: ReactNode;
}

export function ProgressRing({ value, size = 44, stroke = 5, failed = false, label }: ProgressRingProps) {
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.max(0, Math.min(100, value));

    return (
        <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={stroke}
                    className="stroke-slate-200"
                />
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: circumference * (1 - clamped / 100) }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className={failed ? "stroke-tomato" : "stroke-indigo-600"}
                />
            </svg>
            {label !== undefined && (
                <span
                    className={cn(
                        "absolute text-[11px] font-bold leading-none",
                        failed ? "text-tomato" : "text-slate-800",
                    )}
                >
                    {label}
                </span>
            )}
        </span>
    );
}

// ---- Subject glyph: every subject gets its own colour and shape --------------------

const GLYPH_COLORS = ["#2a41db", "#ffc21a", "#ec4b35", "#6ec1ff", "#ff8fb1", "#111633"];
const DARK_TEXT_ON = new Set(["#ffc21a", "#6ec1ff", "#ff8fb1"]);

export function SubjectGlyph({ name, size = 30 }: { name: string; size?: number }) {
    let hash = 0;
    for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;

    const color = GLYPH_COLORS[hash % GLYPH_COLORS.length];
    const shape = (hash >> 3) % 3;
    const textColor = DARK_TEXT_ON.has(color) ? "#111633" : "#ffffff";
    const letter = name.trim().charAt(0).toUpperCase() || "?";

    return (
        <svg width={size} height={size} viewBox="0 0 30 30" className="shrink-0" aria-hidden="true">
            {shape === 0 && <circle cx="15" cy="15" r="14" fill={color} />}
            {shape === 1 && <rect x="2" y="2" width="26" height="26" rx="4" fill={color} />}
            {shape === 2 && <path d="M15 2 28 27H2L15 2Z" fill={color} strokeLinejoin="round" />}
            <text
                x="15"
                y={shape === 2 ? 23 : 20}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={textColor}
                style={{ fontFamily: "var(--font-display)" }}
            >
                {letter}
            </text>
        </svg>
    );
}

// ---- States ------------------------------------------------------------------------

export function LoadingBlock({ label = "Loading..." }: { label?: string }) {
    return (
        <div role="status" aria-label={label} className="space-y-3 p-5">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-5/6" />
        </div>
    );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
    return (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
            <span aria-hidden="true" className="shape-triangle h-10 w-10 bg-tomato" />
            <p className="max-w-md text-sm font-medium text-red-700">{message}</p>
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
        <div className="flex flex-col items-center px-4 py-14 text-center">
            <div className="flex items-end gap-1.5" aria-hidden="true">
                <span className="h-7 w-7 rounded-full bg-sun" />
                <span className="h-7 w-7 rounded-md bg-indigo-500" />
                <span className="shape-triangle h-7 w-7 bg-tomato" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-slate-900">{title}</p>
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
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="text-4xl text-slate-900">{title}</h1>
                {subtitle && <p className="mt-1.5 max-w-xl text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

// ---- Greeting banner (top of the dashboards) ---------------------------------------
// The three shapes follow the pointer at different depths.

export function Greeting({ name, subtitle }: { name: string; subtitle?: string }) {
    const [now] = useState(() => new Date());
    const hour = now.getHours();
    const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const today = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(now);

    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 70, damping: 14 });
    const sy = useSpring(my, { stiffness: 70, damping: 14 });

    const circleX = useTransform(sx, (v: number) => v * -34);
    const circleY = useTransform(sy, (v: number) => v * -34);
    const squareX = useTransform(sx, (v: number) => v * 22);
    const squareY = useTransform(sy, (v: number) => v * 22);
    const triX = useTransform(sx, (v: number) => v * -14);
    const triY = useTransform(sy, (v: number) => v * -14);

    return (
        <div
            className="relative mb-8 overflow-hidden rounded-3xl bg-ink px-7 py-8 text-white sm:px-10 sm:py-10"
            onMouseMove={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                mx.set((event.clientX - box.left) / box.width - 0.5);
                my.set((event.clientY - box.top) / box.height - 0.5);
            }}
            onMouseLeave={() => {
                mx.set(0);
                my.set(0);
            }}
        >
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 sm:block">
                <motion.span style={{ x: circleX, y: circleY }} className="absolute right-24 top-6 h-32 w-32 rounded-full bg-sun" />
                <motion.span
                    style={{ x: squareX, y: squareY }}
                    className="absolute -right-6 top-14 h-36 w-36 rounded-tl-[4.5rem] bg-indigo-500"
                />
                <motion.span style={{ x: triX, y: triY }} className="shape-triangle absolute bottom-4 right-40 h-20 w-20 bg-tomato" />
            </div>

            <div className="relative max-w-xl">
                <p className="text-sm font-medium text-white/60">{today}</p>
                <h1 className="mt-2 text-4xl leading-[1.05] sm:text-5xl">
                    {part}, {name}.
                </h1>
                {subtitle && <p className="mt-3 text-sm text-white/70">{subtitle}</p>}
            </div>
        </div>
    );
}