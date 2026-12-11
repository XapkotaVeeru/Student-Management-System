import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "./cn";

type ToastKind = "success" | "error";

interface ToastItem {
    id: number;
    kind: ToastKind;
    message: string;
}

interface ToastApi {
    success: (message: string) => void;
    error: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<ToastItem[]>([]);
    const nextId = useRef(1);

    const push = useCallback((kind: ToastKind, message: string) => {
        const id = nextId.current++;
        setItems((current) => [...current, { id, kind, message }]);
        window.setTimeout(() => {
            setItems((current) => current.filter((item) => item.id !== id));
        }, kind === "error" ? 6000 : 4000);
    }, []);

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
                className="pointer-events-none fixed right-4 top-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
            >
                {items.map((item) => (
                    <div
                        key={item.id}
                        role={item.kind === "error" ? "alert" : "status"}
                        className={cn(
                            "pop-in pointer-events-auto flex items-start gap-3 rounded-md border border-slate-200 border-l-4 bg-white px-4 py-3 text-sm text-slate-800 shadow-lg",
                            item.kind === "success" ? "border-l-indigo-600" : "border-l-pen",
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className={cn("font-semibold", item.kind === "success" ? "text-indigo-600" : "text-pen")}
                        >
                            {item.kind === "success" ? "✓" : "!"}
                        </span>
                        <span>{item.message}</span>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast(): ToastApi {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used inside <ToastProvider>");
    return context;
}