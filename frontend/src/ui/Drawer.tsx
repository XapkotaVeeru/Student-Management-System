import { useEffect } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

interface DrawerProps {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
}

// A panel that slides in from the right, for looking at one record without leaving the list.
export function Drawer({ open, title, onClose, children, footer }: DrawerProps) {
    useEffect(() => {
        if (!open) return;

        const onKey = (event: { key: string }) => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <div className="fixed inset-0 z-50">
                    <motion.div
                        className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-[2px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />
                    <motion.aside
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", stiffness: 380, damping: 40 }}
                        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-slate-200/70 bg-surface-raised shadow-pop"
                    >
                        <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-4">
                            <h2 className="text-lg text-slate-900">{title}</h2>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="-mr-2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
                        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200/70 bg-slate-50 px-6 py-4">{footer}</div>}
                    </motion.aside>
                </div>
            )}
        </AnimatePresence>
    );
}
