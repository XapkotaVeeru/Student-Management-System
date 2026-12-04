import { useState } from "react";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { ExamDto } from "../../lib/types";
import { ConfirmDialog } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

// Publishes the results of an exam. The server refuses while some marks are not approved yet.
export function PublishExamButton({ exam }: { exam: ExamDto }) {
    const [open, setOpen] = useState(false);

    const mutation = useApiMutation<void, unknown>(() => api.put<unknown>(`/admin/exams/${exam.id}/publish`), {
        success: `Results of ${exam.name} are now published`,
        invalidate: ["/exam", "/admin/marks"],
    });

    async function confirm() {
        try {
            await mutation.mutateAsync();
        } catch {
            // The error toast already shows the server's message (for example, marks still waiting for approval).
        }
        setOpen(false);
    }

    const disabled = !exam.isActive || exam.isPublished;
    let title: string | undefined;
    if (exam.isPublished) title = "Results are already published";
    else if (!exam.isActive) title = "Activate the exam before publishing";

    return (
        <>
            <Button size="sm" disabled={disabled} title={title} onClick={() => setOpen(true)}>
                Publish
            </Button>
            <ConfirmDialog
                open={open}
                title="Publish results"
                message={`Publish the results of "${exam.name}"? Students will be able to see their results. Every mark of the exam must be approved first, and a published exam can no longer be edited.`}
                confirmLabel="Publish"
                loading={mutation.isPending}
                onConfirm={() => void confirm()}
                onCancel={() => setOpen(false)}
            />
        </>
    );
}
