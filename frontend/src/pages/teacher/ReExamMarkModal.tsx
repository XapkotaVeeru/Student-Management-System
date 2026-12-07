import { useState } from "react";
import type { FormEvent } from "react";
import { FormError } from "../../components/FormError";
import { MarkFields } from "../../components/MarkFields";
import { marksObtainedError, maxMarksError } from "../../components/markRules";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { TeacherReExamDto } from "../../lib/types";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ReExamMarkVars {
    marksObtained: number;
    maxMarks: number;
}

interface ReExamMarkModalProps {
    application: TeacherReExamDto;
    onClose: () => void;
}

export function ReExamMarkModal({ application, onClose }: ReExamMarkModalProps) {
    const [obtained, setObtained] = useState("");
    const [max, setMax] = useState("100");
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<ReExamMarkVars, unknown>(
        (vars) => api.post<unknown>(`/teacher/re-exams/${application.applicationId}/marks`, vars),
        {
            success: "Re-exam mark saved as a draft. Submit it from My marks.",
            invalidate: ["/teacher/re-exams", "/teacher/marks"],
            onDone: onClose,
        },
    );

    const errors = {
        obtained: marksObtainedError(obtained, max),
        max: maxMarksError(max),
    };

    function submit() {
        setSubmitted(true);
        if (errors.obtained || errors.max) return;
        mutation.mutate({ marksObtained: Number(obtained), maxMarks: Number(max) });
    }

    return (
        <Modal
            open
            title="Enter re-exam mark"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending}>
                        Save mark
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
                    <p className="font-medium text-slate-900">{application.studentName.trim() || application.studentNumber}</p>
                    <p className="text-slate-600">
                        {application.subjectName} in {application.examName}
                    </p>
                </div>
                <MarkFields
                    obtained={obtained}
                    max={max}
                    onObtained={setObtained}
                    onMax={setMax}
                    obtainedError={submitted ? errors.obtained : undefined}
                    maxError={submitted ? errors.max : undefined}
                />
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
