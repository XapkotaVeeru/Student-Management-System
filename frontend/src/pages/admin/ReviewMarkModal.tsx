import { useState } from "react";
import { ExamName } from "../../components/ExamName";
import { FormError } from "../../components/FormError";
import { maxLengthError } from "../../components/formRules";
import { MarkScore } from "../../components/MarkScore";
import { StudentName } from "../../components/StudentName";
import { SubjectName } from "../../components/SubjectName";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { MarkDto } from "../../lib/types";
import { DetailGrid } from "../../components/DetailGrid";
import { TextAreaField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ReviewVars {
    isApproved: boolean;
    comment: string;
}

interface ReviewMarkModalProps {
    mark: MarkDto;
    onClose: () => void;
}

export function ReviewMarkModal({ mark, onClose }: ReviewMarkModalProps) {
    const [comment, setComment] = useState("");
    const [triedReject, setTriedReject] = useState(false);

    const mutation = useApiMutation<ReviewVars, { approved: boolean }>(
        (vars) => api.put<unknown>(`/admin/marks/${mark.id}/review`, vars).then(() => ({ approved: vars.isApproved })),
        {
            success: (result) => (result.approved ? "Mark approved" : "Mark rejected"),
            invalidate: ["/admin/marks"],
            onDone: onClose,
        },
    );

    const lengthProblem = maxLengthError(comment, "Comment", 500);
    const commentError =
        lengthProblem ?? (triedReject && !comment.trim() ? "A comment is required when rejecting a mark" : undefined);

    function approve() {
        if (lengthProblem) return;
        mutation.mutate({ isApproved: true, comment: comment.trim() });
    }

    function reject() {
        setTriedReject(true);
        if (!comment.trim() || lengthProblem) return;
        mutation.mutate({ isApproved: false, comment: comment.trim() });
    }

    return (
        <Modal
            open
            title="Review mark"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={reject} disabled={mutation.isPending}>
                        Reject
                    </Button>
                    <Button onClick={approve} loading={mutation.isPending}>
                        Approve
                    </Button>
                </>
            }
        >
            <div className="space-y-4">
                <DetailGrid
                    items={[
                        { label: "Student", value: <StudentName id={mark.studentId} /> },
                        { label: "Exam", value: <ExamName id={mark.examId} /> },
                        { label: "Subject", value: <SubjectName id={mark.subjectId} /> },
                        { label: "Marks", value: <MarkScore obtained={mark.marksObtained} max={mark.maxMarks} /> },
                    ]}
                />
                <TextAreaField
                    label="Comment"
                    value={comment}
                    onChange={setComment}
                    hint="Optional when approving. Required when rejecting: the teacher sees it and can correct the mark."
                    error={commentError}
                />
                <FormError message={mutation.error?.message} />
            </div>
        </Modal>
    );
}
