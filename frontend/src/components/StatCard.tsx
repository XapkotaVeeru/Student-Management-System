import { Link } from "react-router-dom";
import { cn } from "../ui/cn";

interface StatCardProps {
    label: string;
    // undefined while loading
    value: number | undefined;
    hint: string;
    to: string;
    isError?: boolean;
    // Highlights the card (for example when something is waiting for the admin).
    attention?: boolean;
}

// A dashboard number that links to the screen where it is handled.
export function StatCard({ label, value, hint, to, isError = false, attention = false }: StatCardProps) {
    return (
        <Link
            to={to}
            className={cn(
                "block rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md",
                attention ? "border-amber-300 bg-amber-50" : "border-slate-200",
            )}
        >
            <p className="text-sm font-medium text-slate-600">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
                {isError ? <span className="text-base font-normal text-red-600">Could not load</span> : (value ?? "...")}
            </p>
            <p className="mt-1 text-xs text-slate-500">{hint}</p>
        </Link>
    );
}
