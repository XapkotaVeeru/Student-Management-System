import { useId } from "react";
import { motion } from "motion/react";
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

// A segmented control: the white pill slides to the tab you pick.
export function Tabs({ tabs, active, onChange }: TabsProps) {
    const pillId = useId();

    return (
        <div role="tablist" className="mb-5 inline-flex gap-1 rounded-2xl bg-slate-200/60 p-1">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === active}
                    onClick={() => onChange(tab.id)}
                    className={cn(
                        "relative rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                        tab.id === active ? "text-ink" : "text-slate-500 hover:text-slate-800",
                    )}
                >
                    {tab.id === active && (
                        <motion.span
                            layoutId={pillId}
                            className="absolute inset-0 rounded-xl bg-white shadow-sm"
                            transition={{ type: "spring", stiffness: 480, damping: 36 }}
                        />
                    )}
                    <span className="relative">{tab.label}</span>
                </button>
            ))}
        </div>
    );
}