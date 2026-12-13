import type { ReactNode } from "react";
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
    // Marks a number that needs someone to act (for example marks waiting for review).
    attention?: boolean;
    icon?: ReactNode;
}

// A dashboard number that links to the screen where it is handled.
export function StatCard({ label, value, hint, to, isError = false, attention = false, icon }: StatCardProps) {
    return (
        <Link
            to={to}
            className={cn(
                "group relative flex flex-col overflow-hidden rounded-card border bg-surface p-5 shadow-card transition-all duration-200",
                "hover:-translate-y-0.5 hover:shadow-lift focus-visible:-translate-y-0.5",
                attention ? "border-sun/60 hover:border-sun" : "border-slate-200/80 hover:border-indigo-300",
            )}
        >
            {attention && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-sun" />}

            <div className="flex items-start justify-between gap-3">
                <span
                    aria-hidden="true"
                    className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl [&>svg]:h-5 [&>svg]:w-5",
                        attention ? "bg-sun/20 text-[#8a5d00] dark:text-sun" : "bg-indigo-50 text-indigo-600 dark:text-indigo-700",
                    )}
                >
                    {icon}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-all duration-200 group-hover:bg-indigo-600 group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-px group-hover:-translate-y-px" />
                </span>
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-600">{label}</p>

            <div className="mt-1.5 flex items-center gap-3">
                <p className="font-display text-[2.75rem] font-bold leading-none text-slate-900">
                    {isError ? (
                        <span className="font-sans text-base font-medium text-red-700">Could not load</span>
                    ) : value === undefined ? (
                        <span className="inline-block h-11 w-16 rounded-lg skeleton" />
                    ) : (
                        <AnimatedNumber value={value} />
                    )}
                </p>
                {attention && !isError && value !== undefined && (
                    <span className="relative flex h-2.5 w-2.5" title="Needs action">
                        <span className="ping-soft relative h-2.5 w-2.5 rounded-full bg-sun" aria-hidden="true" />
                        <span className="sr-only">Needs action</span>
                    </span>
                )}
            </div>

            <p className="mt-3 text-xs text-slate-500">{hint}</p>
        </Link>
    );
}
