import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { cn } from "./cn";

type ToastKind = "success" | "error";

interface ToastItem {
    id: number;
    kind: ToastKind;
    message: string;
    duration: number;
}

interface ToastApi {
    success: (message: string) => void;
    error: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<ToastItem[]>([]);
    const nextId = useRef(1);

    const dismiss = useCallback((id: number) => {
        setItems((current) => current.filter((item) => item.id !== id));
    }, []);

    const push = useCallback(
        (kind: ToastKind, message: string) => {
            const id = nextId.current++;
            const duration = kind === "error" ? 6000 : 4000;
            setItems((current) => [...current, { id, kind, message, duration }]);
            window.setTimeout(() => dismiss(id), duration);
        },
        [dismiss],
    );

    const api = useMemo<ToastApi>(
        () => ({
            success: (message: string) => push("success", message),
            error: (message: string) => push("error", message),
        }),
        [push],
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div
                aria-live="polite"
                className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-96 max-w-[calc(100vw-2rem)] flex-col gap-2"
            >
                <AnimatePresence>
                    {items.map((item) => (
                        <motion.div
                            key={item.id}
                            layout
                            role={item.kind === "error" ? "alert" : "status"}
                            initial={{ opacity: 0, x: 48, scale: 0.96 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 48, scale: 0.96 }}
                            transition={{ type: "spring", stiffness: 420, damping: 30 }}
                            className="pointer-events-auto relative overflow-hidden rounded-2xl bg-ink text-white shadow-xl"
                        >
                            <div className="flex items-start gap-3 px-4 py-3.5">
                                {item.kind === "success" ? (
                                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-sun" />
                                ) : (
                                    <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-tomato" />
                                )}
                                <p className="flex-1 text-sm">{item.message}</p>
                                <button
                                    type="button"
                                    onClick={() => dismiss(item.id)}
                                    aria-label="Dismiss"
                                    className="rounded-lg p-1 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                            {/* Time left before the toast goes away */}
                            <motion.div
                                className={cn("h-1 origin-left", item.kind === "success" ? "bg-sun" : "bg-tomato")}
                                initial={{ scaleX: 1 }}
                                animate={{ scaleX: 0 }}
                                transition={{ duration: item.duration / 1000, ease: "linear" }}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

export function useToast(): ToastApi {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used inside <ToastProvider>");
    return context;
}