import { useEffect, useRef, useState } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { animate, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { CalendarDays, TriangleAlert } from "lucide-react";
import { cn } from "./cn";

// ---- Logo (circle, square, triangle) -----------------------------------------------
// The three shapes are the brand. They also carry meaning elsewhere in the app:
// circle = done, square = in progress, triangle = needs attention.

export function Logo({ className }: { className?: string }) {
    return (
        <svg className={cn("logo-mark", className ?? "h-9 w-9")} viewBox="0 0 36 36" aria-hidden="true">
            <circle className="l-circle" cx="10" cy="10" r="8" fill="#ffc21a" />
            <rect className="l-square" x="19" y="2" width="15" height="15" rx="2.5" fill="#5f76fa" />
            <path className="l-tri" d="M18 20 29 34H7L18 20Z" fill="#ec4b35" strokeLinejoin="round" />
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

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "soft";
type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        "bg-indigo-600 text-white shadow-[inset_0_1px_0_0_rgb(255_255_255/0.2),0_1px_2px_0_rgb(20_30_102/0.4)] hover:bg-indigo-500 hover:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.24),0_6px_16px_-6px_rgb(42_65_219/0.7)]",
    secondary:
        "border border-slate-200 bg-surface text-slate-800 shadow-[0_1px_2px_0_rgb(15_20_50/0.05)] hover:border-slate-300 hover:bg-slate-50",
    danger:
        "bg-tomato text-white shadow-[inset_0_1px_0_0_rgb(255_255_255/0.2),0_1px_2px_0_rgb(120_30_15/0.4)] hover:bg-red-700 hover:shadow-[0_6px_16px_-6px_rgb(236_75_53/0.7)]",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    soft: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100",
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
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
                "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold transition-all duration-150",
                "active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none disabled:active:scale-100",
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
// Every badge starts with a small shape, so the state reads even without colour.

export type BadgeTone = "gray" | "blue" | "green" | "red" | "amber" | "indigo";
type BadgeShape = "circle" | "square" | "triangle" | "ring";

const toneClasses: Record<BadgeTone, string> = {
    gray: "tone-gray",
    blue: "tone-blue",
    green: "tone-green",
    red: "tone-red",
    amber: "tone-amber",
    indigo: "tone-indigo",
};

const toneShape: Record<BadgeTone, BadgeShape> = {
    green: "circle",
    indigo: "circle",
    blue: "square",
    amber: "square",
    red: "triangle",
    gray: "ring",
};

function ShapeDot({ shape }: { shape: BadgeShape }) {
    const base = "inline-block h-2 w-2 shrink-0 bg-current";
    if (shape === "circle") return <span aria-hidden="true" className={cn(base, "rounded-full")} />;
    if (shape === "square") return <span aria-hidden="true" className={cn(base, "rounded-[2px]")} />;
    if (shape === "triangle") return <span aria-hidden="true" className={cn(base, "shape-triangle h-[9px] w-[9px]")} />;
    return <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0 rounded-full border-[1.5px] border-current opacity-70" />;
}

export function Badge({ tone = "gray", children }: { tone?: BadgeTone; children: ReactNode }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
                toneClasses[tone],
            )}
        >
            <ShapeDot shape={toneShape[tone]} />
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

// ---- Avatar ------------------------------------------------------------------------

function initialsOf(name: string): string {
    const parts = name
        .trim()
        .split(/[\s._-]+/)
        .filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

function hashOf(text: string): number {
    let hash = 0;
    for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return hash;
}

// A round badge with initials. The colour is picked from the text, so a person always looks the same.
export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
    return (
        <span
            aria-hidden="true"
            style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.38)) }}
            className={cn(
                "inline-flex shrink-0 select-none items-center justify-center rounded-full font-display font-bold",
                `av-${hashOf(name.trim().toLowerCase()) % 6}`,
                className,
            )}
        >
            {initialsOf(name)}
        </span>
    );
}

// ---- Keyboard hint -----------------------------------------------------------------

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <kbd
            className={cn(
                "inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-1.5 font-sans text-[11px] font-semibold text-slate-500",
                className,
            )}
        >
            {children}
        </kbd>
    );
}

// ---- Card --------------------------------------------------------------------------

export function Card({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn("rounded-card border border-slate-200/80 bg-surface shadow-card", className)}>{children}</div>;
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
        <span ref={ref} className={cn("tnum", className)}>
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
                        "tnum absolute text-[11px] font-bold leading-none",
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

const GLYPH_COLORS = ["#2a41db", "#ffc21a", "#ec4b35", "#6ec1ff", "#ff8fb1", "#14a26c"];
const DARK_TEXT_ON = new Set(["#ffc21a", "#6ec1ff", "#ff8fb1"]);

export function SubjectGlyph({ name, size = 30 }: { name: string; size?: number }) {
    const hash = hashOf(name);
    const color = GLYPH_COLORS[hash % GLYPH_COLORS.length];
    const shape = (hash >>> 3) % 3;
    const textColor = DARK_TEXT_ON.has(color) ? "#0d1230" : "#ffffff";
    const letter = name.trim().charAt(0).toUpperCase() || "?";

    return (
        <svg width={size} height={size} viewBox="0 0 30 30" className="shrink-0" aria-hidden="true">
            {shape === 0 && <circle cx="15" cy="15" r="14" fill={color} />}
            {shape === 1 && <rect x="2" y="2" width="26" height="26" rx="5" fill={color} />}
            {shape === 2 && <path d="M15 2 28 27H2L15 2Z" fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />}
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
        <div role="alert" className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <span className="tone-red flex h-11 w-11 items-center justify-center rounded-full">
                <TriangleAlert className="h-5 w-5" />
            </span>
            <div>
                <p className="font-display text-base font-semibold text-slate-900">Something went wrong</p>
                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{message}</p>
            </div>
            {onRetry && (
                <Button variant="secondary" size="sm" onClick={onRetry}>
                    Try again
                </Button>
            )}
        </div>
    );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
    return (
        <div className="flex flex-col items-center px-4 py-14 text-center">
            <motion.div
                className="flex items-end gap-1.5"
                aria-hidden="true"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
            >
                <span className="h-6 w-6 rounded-full bg-sun" />
                <span className="h-6 w-6 rounded-md bg-indigo-500" />
                <span className="shape-triangle h-6 w-6 bg-tomato" />
            </motion.div>
            <p className="mt-4 font-display text-lg font-semibold text-slate-900">{title}</p>
            {hint && <p className="mt-1 max-w-sm text-sm text-slate-500">{hint}</p>}
            {action && <div className="mt-4">{action}</div>}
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
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-3xl leading-tight text-slate-900 sm:text-[2.15rem]">{title}</h1>
                {subtitle && <p className="mt-1.5 max-w-xl text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

// ---- Greeting banner (top of the dashboards) ---------------------------------------
// Concentric rings and the three brand shapes follow the pointer at different depths.

export function Greeting({ name, subtitle }: { name: string; subtitle?: string }) {
    const [now] = useState(() => new Date());
    const hour = now.getHours();
    const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const today = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(now);

    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 70, damping: 14 });
    const sy = useSpring(my, { stiffness: 70, damping: 14 });

    const circleX = useTransform(sx, (v: number) => v * -30);
    const circleY = useTransform(sy, (v: number) => v * -30);
    const squareX = useTransform(sx, (v: number) => v * 20);
    const squareY = useTransform(sy, (v: number) => v * 20);
    const triX = useTransform(sx, (v: number) => v * -12);
    const triY = useTransform(sy, (v: number) => v * -12);
    const ringsX = useTransform(sx, (v: number) => v * 8);
    const ringsY = useTransform(sy, (v: number) => v * 8);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-8 overflow-hidden rounded-sheet bg-ink px-6 py-7 text-white ring-1 ring-white/10 sm:px-9 sm:py-9"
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
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-3/5 sm:block">
                <motion.svg
                    style={{ x: ringsX, y: ringsY }}
                    className="absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2"
                    viewBox="0 0 420 420"
                    fill="none"
                >
                    <circle cx="210" cy="210" r="90" stroke="white" strokeOpacity="0.1" />
                    <circle cx="210" cy="210" r="140" stroke="white" strokeOpacity="0.08" />
                    <circle cx="210" cy="210" r="190" stroke="white" strokeOpacity="0.06" />
                </motion.svg>
                <motion.span style={{ x: circleX, y: circleY }} className="absolute right-28 top-8 h-20 w-20 rounded-full bg-sun" />
                <motion.span
                    style={{ x: squareX, y: squareY }}
                    className="absolute right-8 top-20 h-24 w-24 rounded-[1.25rem] bg-indigo-500"
                />
                <motion.span style={{ x: triX, y: triY }} className="shape-triangle absolute bottom-6 right-44 h-14 w-14 bg-tomato" />
            </div>

            <div className="relative max-w-xl">
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {today}
                </p>
                <h1 className="mt-4 text-3xl leading-[1.08] sm:text-[2.6rem]">
                    {part}, {name}.
                </h1>
                {subtitle && <p className="mt-2.5 text-sm text-white/65">{subtitle}</p>}
            </div>
        </motion.div>
    );
}
