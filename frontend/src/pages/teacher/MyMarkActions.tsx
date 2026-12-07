import { useState } from "react";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { TeacherMarkDto } from "../../lib/types";
import { ConfirmDialog } from "../../ui/Modal";
import { Button } from "../../ui/primitives";
import { EditMarkModal } from "./EditMarkModal";

export function MyMarkActions({ mark }: { mark: TeacherMarkDto }) {
    const [editOpen, setEditOpen] = useState(false);
    const [submitOpen, setSubmitOpen] = useState(false);

    const submitMutation = useApiMutation<void, unknown>(() => api.put<unknown>(`/teacher/marks/${mark.id}/submit`), {
        success: "Mark submitted for review",
        invalidate: ["/teacher/marks"],
        onDone: () => setSubmitOpen(false),
    });

    // Draft and Rejected marks can be edited. Only Draft marks can be submitted
    // (a rejected mark becomes a draft again after it is edited).
    const canEdit = mark.status === "Draft" || mark.status === "Rejected";
    const canSubmit = mark.status === "Draft";

    if (!canEdit) {
        return <span className="text-slate-400">-</span>;
    }

    return (
        <div className="flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="secondary" onClick={() => setEditOpen(true)}>
                Edit
            </Button>
            {canSubmit && (
                <Button size="sm" onClick={() => setSubmitOpen(true)}>
                    Submit
                </Button>
            )}

            {editOpen && <EditMarkModal mark={mark} onClose={() => setEditOpen(false)} />}

            <ConfirmDialog
                open={submitOpen}
                title="Submit mark"
                message={`Submit ${mark.marksObtained} / ${mark.maxMarks} for ${mark.studentName.trim() || mark.studentNumber} in ${mark.subjectName}? You cannot edit it while it is waiting for review.`}
                confirmLabel="Submit"
                loading={submitMutation.isPending}
                onConfirm={() => submitMutation.mutate()}
                onCancel={() => setSubmitOpen(false)}
            />
        </div>
    );
}
