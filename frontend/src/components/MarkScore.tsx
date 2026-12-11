import { PASS_PERCENT, percent } from "../lib/format";
import { cn } from "../ui/cn";
import { ProgressRing } from "../ui/primitives";

// A mark with a ring that fills to the percentage. The ring turns tomato below the pass mark.
export function MarkScore({ obtained, max }: { obtained: number; max: number }) {
    const value = percent(obtained, max);
    const failed = value < PASS_PERCENT;

    return (
        <span className="inline-flex items-center gap-3 whitespace-nowrap">
            <ProgressRing value={value} size={42} stroke={5} failed={failed} label={`${Math.round(value)}`} />
            <span className="leading-tight">
                <span className={cn("block text-sm font-bold", failed ? "text-red-700" : "text-slate-900")}>
                    {obtained} / {max}
                </span>
                <span className="block text-xs text-slate-500">{value}%</span>
            </span>
        </span>
    );
}