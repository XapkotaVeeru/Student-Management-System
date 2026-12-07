import { useState } from "react";
import type { FormEvent } from "react";
import { FormError } from "../../components/FormError";
import { maxLengthError } from "../../components/formRules";
import { MarkScore } from "../../components/MarkScore";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { StudentResultDto } from "../../lib/types";
import { firstError, requiredError } from "../../lib/validation";
import { TextAreaField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ApplyVars {
    examId: number;
    subjectId: number;
    reason: string;
}

interface ApplyReExamModalProps {
    result: StudentResultDto;
    onClose: () => void;
}

export function ApplyReExamModal({ result, onClose }: ApplyReExamModalProps) {
    const [reason, setReason] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<ApplyVars, unknown>(
        (vars) => api.post<unknown>("/student/re-exams", vars),
        {
            success: "Re-exam application submitted",
            invalidate: ["/student/re-exams"],
            onDone: onClose,
        },
    );

    const reasonError = firstError(requiredError(reason, "Reason"), maxLengthError(reason, "Reason", 500));

    function submit() {
        setSubmitted(true);
        if (reasonError) return;
        mutation.mutate({ examId: result.examId, subjectId: result.subjectId, reason: reason.trim() });
    }

    return (
        <Modal
            open
            title="Apply for re-exam"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending}>
                        Submit application
                    </Button>
                </>
            }
        >
            <form
                className="space-y-4"
                onSubmit={(e: FormEvent) => {
                    e.preventDefault();
                    submit();
                }}
            >
                <div className="rounded-lg bg-slate-50 px-4 py-3 text-sm">
                    <p className="font-medium text-slate-900">
                        {result.subjectName} in {result.examName}
                    </p>
                    <p className="mt-1 text-slate-600">
                        Your result: <MarkScore obtained={result.marksObtained} max={result.maxMarks} />
                    </p>
                </div>
                <TextAreaField
                    label="Why do you want a re-exam?"
                    required
                    value={reason}
                    onChange={setReason}
                    hint="The administrator reads this before deciding."
                    error={submitted ? reasonError : undefined}
                />
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
