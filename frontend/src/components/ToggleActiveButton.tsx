import { useState } from "react";
import { api } from "../lib/api";
import { useApiMutation } from "../lib/hooks";
import { ConfirmDialog } from "../ui/Modal";
import { Button } from "../ui/primitives";

interface ToggleActiveButtonProps {
    // API path of the record type, for example "/student". Calls PUT {path}/{id}/activate or /deactivate.
    path: string;
    id: number;
    active: boolean;
    // For example "student" (used in the dialog and the toast).
    noun: string;
    // Name of the record, shown in the dialog.
    name: string;
    // Cached lists to reload afterwards, for example ["/student", "/user"].
    invalidate: string[];
    // Extra sentence shown when deactivating.
    deactivateHint?: string;
    disabled?: boolean;
    title?: string;
}

export function ToggleActiveButton({
                                       path,
                                       id,
                                       active,
                                       noun,
                                       name,
                                       invalidate,
                                       deactivateHint,
                                       disabled,
                                       title,
                                   }: ToggleActiveButtonProps) {
    const [open, setOpen] = useState(false);

    const verb = active ? "deactivate" : "activate";
    const label = active ? "Deactivate" : "Activate";
    const nounCapital = noun.charAt(0).toUpperCase() + noun.slice(1);

    const mutation = useApiMutation<void, unknown>(() => api.put<unknown>(`${path}/${id}/${verb}`), {
        success: `${nounCapital} ${active ? "deactivated" : "activated"}`,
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

    const message = active
        ? `Deactivate ${noun} "${name}"? ${deactivateHint ?? ""}`.trim()
        : `Activate ${noun} "${name}"?`;

    return (
        <>
            <Button size="sm" variant="secondary" disabled={disabled} title={title} onClick={() => setOpen(true)}>
                {label}
            </Button>
            <ConfirmDialog
                open={open}
                title={`${label} ${noun}`}
                message={message}
                confirmLabel={label}
                danger={active}
                loading={mutation.isPending}
                onConfirm={() => void confirm()}
                onCancel={() => setOpen(false)}
            />
        </>
    );
}