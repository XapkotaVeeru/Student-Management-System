import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../ui/cn";
import { AnimatedNumber } from "../ui/primitives";

interface StatCardProps {
    label: string;
    // undefined while loading
    value: number | undefined;
    hint: string;
    to: string;
    isError?: boolean;
    // Fills the card with yellow when something is waiting for action (for example marks to review).
    attention?: boolean;
}

// A dashboard number that links to the screen where it is handled.
export function StatCard({ label, value, hint, to, isError = false, attention = false }: StatCardProps) {
    return (
        <Link
            to={to}
            className={cn(
                "group relative block overflow-hidden rounded-3xl p-6 transition-all duration-200 hover:-translate-y-1",
                attention
                    ? "bg-sun text-ink hover:shadow-[0_16px_32px_-12px_rgb(255_194_26/0.7)]"
                    : "border border-slate-200/80 bg-white hover:border-ink hover:shadow-[0_16px_32px_-16px_rgb(17_22_51/0.35)]",
            )}
        >
            <span
                className={cn(
                    "absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                    attention
                        ? "bg-ink/10 group-hover:bg-ink group-hover:text-white"
                        : "bg-slate-100 text-slate-500 group-hover:bg-ink group-hover:text-white",
                )}
            >
                <ArrowUpRight className="h-4 w-4" />
            </span>

            <p className={cn("max-w-[75%] text-sm font-semibold", attention ? "text-ink" : "text-slate-600")}>{label}</p>
            <p className="mt-4 font-display text-6xl font-bold leading-none">
                {isError ? (
                    <span className="font-sans text-base font-medium text-red-700">Could not load</span>
                ) : value === undefined ? (
                    <span className="inline-block h-14 w-16 rounded-xl skeleton" />
                ) : (
                    <AnimatedNumber value={value} />
                )}
            </p>
            <p className={cn("mt-4 text-xs", attention ? "text-ink/70" : "text-slate-500")}>{hint}</p>
        </Link>
    );
}