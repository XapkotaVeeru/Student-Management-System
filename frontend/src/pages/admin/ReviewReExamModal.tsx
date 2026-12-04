import { useState } from "react";
import { DetailGrid } from "../../components/DetailGrid";
import { ExamName } from "../../components/ExamName";
import { FormError } from "../../components/FormError";
import { maxLengthError } from "../../components/formRules";
import { StudentName } from "../../components/StudentName";
import { SubjectName } from "../../components/SubjectName";
import { api } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import { useApiMutation } from "../../lib/hooks";
import type { ReExamDto } from "../../lib/types";
import { TextAreaField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ReviewVars {
    status: "Approved" | "Rejected";
    reason: string;
}

interface ReviewReExamModalProps {
    application: ReExamDto;
    onClose: () => void;
}

export function ReviewReExamModal({ application, onClose }: ReviewReExamModalProps) {
    const [reason, setReason] = useState("");

    const mutation = useApiMutation<ReviewVars, { status: ReviewVars["status"] }>(
        (vars) =>
            api
                .put<unknown>(`/admin/re-exams/${application.id}/review`, vars)
                .then(() => ({ status: vars.status })),
        {
            success: (result) => (result.status === "Approved" ? "Re-exam approved" : "Re-exam rejected"),
            invalidate: ["/admin/re-exams"],
            onDone: onClose,
        },
    );

    const reasonError = maxLengthError(reason, "Reason", 500);

    function review(status: ReviewVars["status"]) {
        if (reasonError) return;
        mutation.mutate({ status, reason: reason.trim() });
    }

    return (
        <Modal
            open
            title="Review re-exam application"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={() => review("Rejected")} disabled={mutation.isPending}>
                        Reject
                    </Button>
                    <Button onClick={() => review("Approved")} loading={mutation.isPending}>
                        Approve
                    </Button>
                </>
            }
        >
            <div className="space-y-4">
                <DetailGrid
                    items={[
                        { label: "Student", value: <StudentName id={application.studentId} /> },
                        { label: "Applied on", value: formatDateTime(application.appliedAt) },
                        { label: "Exam", value: <ExamName id={application.examId} /> },
                        { label: "Subject", value: <SubjectName id={application.subjectId} /> },
                    ]}
                />
                <div>
                    <p className="text-xs font-medium text-slate-500">Student's reason</p>
                    <p className="mt-0.5 whitespace-pre-wrap rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">
                        {application.reason || "-"}
                    </p>
                </div>
                <TextAreaField
                    label="Your note to the student"
                    value={reason}
                    onChange={setReason}
                    hint="Optional. Saved with the decision."
                    error={reasonError}
                />
                <FormError message={mutation.error?.message} />
            </div>
        </Modal>
    );
}
