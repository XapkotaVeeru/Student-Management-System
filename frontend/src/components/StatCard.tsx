import { Link } from "react-router-dom";
import { cn } from "../ui/cn";

interface StatCardProps {
    label: string;
    // undefined while loading
    value: number | undefined;
    hint: string;
    to: string;
    isError?: boolean;
    // Marks the card as waiting for action (for example when something needs the admin's review).
    attention?: boolean;
}

// A dashboard number that links to the screen where it is handled.
export function StatCard({ label, value, hint, to, isError = false, attention = false }: StatCardProps) {
    return (
        <Link
            to={to}
            className={cn(
                "block rounded-lg border border-t-4 border-slate-200 bg-white p-5 transition-colors hover:border-indigo-400",
                attention ? "border-t-pen" : "border-t-slate-300",
            )}
        >
            <p className="text-sm text-slate-600">{label}</p>
            <p className="mt-3 font-display text-5xl leading-none text-slate-900">
                {isError ? (
                    <span className="font-sans text-base text-pen">Could not load</span>
                ) : (
                    <span className={cn(attention && "marker")}>{value ?? "…"}</span>
                )}
            </p>
            <p className="mt-3 text-xs text-slate-500">{hint}</p>
        </Link>
    );
}