import type { ReactNode } from "react";

export interface DetailItem {
    label: string;
    value: ReactNode;
}

// Label + value tiles in two columns (for "details" dialogs and profile cards).
export function DetailGrid({ items }: { items: DetailItem[] }) {
    return (
        <dl className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-200/60 bg-slate-50 px-4 py-3">
                    <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
                    <dd className="mt-1 break-words text-sm font-semibold text-slate-900">{item.value}</dd>
                </div>
            ))}
        </dl>
    );
}
