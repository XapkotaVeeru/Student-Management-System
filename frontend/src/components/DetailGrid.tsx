import type { ReactNode } from "react";

export interface DetailItem {
    label: string;
    value: ReactNode;
}

// Label + value pairs in two columns, ruled like a form (for "details" dialogs and profile cards).
export function DetailGrid({ items }: { items: DetailItem[] }) {
    return (
        <dl className="grid gap-x-8 sm:grid-cols-2">
            {items.map((item) => (
                <div key={item.label} className="border-b border-dashed border-slate-200 py-3">
                    <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
                    <dd className="mt-0.5 break-words text-sm text-slate-900">{item.value}</dd>
                </div>
            ))}
        </dl>
    );
}