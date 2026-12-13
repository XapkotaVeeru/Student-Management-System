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

// A segmented control: the pill slides to the tab you pick.
export function Tabs({ tabs, active, onChange }: TabsProps) {
    const pillId = useId();

    return (
        <div role="tablist" className="mb-5 inline-flex gap-1 rounded-xl bg-slate-100 p-1">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === active}
                    onClick={() => onChange(tab.id)}
                    className={cn(
                        "relative rounded-[9px] px-4 py-1.5 text-sm font-semibold transition-colors",
                        tab.id === active ? "text-slate-900" : "text-slate-500 hover:text-slate-800",
                    )}
                >
                    {tab.id === active && (
                        <motion.span
                            layoutId={pillId}
                            className="absolute inset-0 rounded-[9px] bg-surface shadow-[0_1px_3px_0_rgb(15_20_50/0.14)]"
                            transition={{ type: "spring", stiffness: 480, damping: 36 }}
                        />
                    )}
                    <span className="relative">{tab.label}</span>
                </button>
            ))}
        </div>
    );
}
