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
            <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className={cn(
                            "pointer-events-auto rounded-lg border px-4 py-3 text-sm shadow-lg",
                            item.kind === "success"
                                ? "border-green-200 bg-green-50 text-green-800"
                                : "border-red-200 bg-red-50 text-red-800",
                        )}
                    >
                        {item.message}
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