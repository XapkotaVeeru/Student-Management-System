import { PASS_PERCENT, percent } from "../lib/format";
import { cn } from "../ui/cn";

// "45 / 100 (45%)", shown in red when the percentage is below the pass mark.
export function MarkScore({ obtained, max }: { obtained: number; max: number }) {
    const value = percent(obtained, max);
    const failed = value < PASS_PERCENT;

    return (
        <span className={cn("whitespace-nowrap", failed ? "font-medium text-red-600" : "text-slate-700")}>
            {obtained} / {max} <span className="text-xs">({value}%)</span>
        </span>
    );
}
