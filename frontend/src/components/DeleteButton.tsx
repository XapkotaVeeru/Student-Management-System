import { useState } from "react";
import { api } from "../lib/api";
import { useApiMutation } from "../lib/hooks";
import { ConfirmDialog } from "../ui/Modal";
import { Button } from "../ui/primitives";

interface DeleteButtonProps {
    // API path of the record type. Calls DELETE {path}/{id}.
    path: string;
    id: number;
    // For example "teacher assignment" (used in the dialog and the toast).
    noun: string;
    // What is being removed, shown in the dialog.
    name: string;
    // Cached lists to reload afterwards.
    invalidate: string[];
    label?: string;
}

// A "Remove" button that asks for confirmation before deleting.
export function DeleteButton({ path, id, noun, name, invalidate, label = "Remove" }: DeleteButtonProps) {
    const [open, setOpen] = useState(false);
    const nounCapital = noun.charAt(0).toUpperCase() + noun.slice(1);

    const mutation = useApiMutation<void, unknown>(() => api.del<unknown>(`${path}/${id}`), {
        success: `${nounCapital} removed`,
        invalidate,
    });

    async function confirm() {
        try {
            await mutation.mutateAsync();
        } catch {
            // The error toast already shows the server's message.
        }
        setOpen(false);
    }

    return (
        <>
            <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
                {label}
            </Button>
            <ConfirmDialog
                open={open}
                title={`${label} ${noun}`}
                message={`${label} ${name}? This cannot be undone.`}
                confirmLabel={label}
                danger
                loading={mutation.isPending}
                onConfirm={() => void confirm()}
                onCancel={() => setOpen(false)}
            />
        </>
    );
}
