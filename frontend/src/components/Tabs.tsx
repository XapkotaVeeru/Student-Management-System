import { cn } from "../ui/cn";

export interface TabItem {
    id: string;
    label: string;
}

interface TabsProps {
    tabs: TabItem[];
    active: string;
    onChange: (id: string) => void;
}

// A simple row of tab buttons. The screen decides what to show for the active tab.
export function Tabs({ tabs, active, onChange }: TabsProps) {
    return (
        <div role="tablist" className="mb-5 flex gap-1 border-b border-slate-200">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === active}
                    onClick={() => onChange(tab.id)}
                    className={cn(
                        "-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors",
                        tab.id === active
                            ? "border-indigo-600 text-indigo-700"
                            : "border-transparent text-slate-500 hover:text-slate-800",
                    )}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
}
