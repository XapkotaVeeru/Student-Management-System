import { PASS_PERCENT, percent } from "../lib/format";

// A mark as a teacher would write it: green-ink number when passed, circled in red pen when below the pass mark.
export function MarkScore({ obtained, max }: { obtained: number; max: number }) {
    const value = percent(obtained, max);
    const failed = value < PASS_PERCENT;

    return (
        <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
            {failed ? (
                <span className="circled font-hand text-2xl leading-none text-pen">{obtained}</span>
            ) : (
                <span className="font-display text-xl leading-none text-indigo-800">{obtained}</span>
            )}
            <span className="text-xs text-slate-500">
                out of {max} ({value}%)
            </span>
        </span>
    );
}