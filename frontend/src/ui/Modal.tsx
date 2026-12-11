import { useEffect } from "react";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { Button } from "./primitives";

interface ModalProps {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
    wide?: boolean;
}

export function Modal({ open, title, onClose, children, footer, wide = false }: ModalProps) {
    useEffect(() => {
        if (!open) return;

        const onKey = (event: { key: string }) => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
            <div className="fixed inset-0 bg-board/60" onClick={onClose} />
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={cn(
                    "pop-in relative z-10 w-full overflow-hidden rounded-lg bg-white shadow-2xl",
                    wide ? "max-w-2xl" : "max-w-md",
                )}
            >
                <div className="chalkboard flex items-center justify-between px-5 py-4 text-white">
                    <h2 className="text-xl">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                        aria-label="Close"
                    >
                        ✕
                    </button>
                </div>
                <div className="px-5 py-5">{children}</div>
                {footer && (
                    <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    danger?: boolean;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmDialog({
                                  open,
                                  title,
                                  message,
                                  confirmLabel = "Confirm",
                                  danger = false,
                                  loading = false,
                                  onConfirm,
                                  onCancel,
                              }: ConfirmDialogProps) {
    return (
        <Modal
            open={open}
            title={title}
            onClose={onCancel}
            footer={
                <>
                    <Button variant="secondary" onClick={onCancel} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} loading={loading}>
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <p className="text-sm text-slate-600">{message}</p>
        </Modal>
    );
}