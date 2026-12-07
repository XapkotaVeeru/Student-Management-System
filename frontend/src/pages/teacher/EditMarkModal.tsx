import { useState } from "react";
import type { FormEvent } from "react";
import { FormError } from "../../components/FormError";
import { MarkFields } from "../../components/MarkFields";
import { marksObtainedError, maxMarksError } from "../../components/markRules";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { TeacherMarkDto } from "../../lib/types";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface EditMarkVars {
    marksObtained: number;
    maxMarks: number;
}

interface EditMarkModalProps {
    mark: TeacherMarkDto;
    onClose: () => void;
}

export function EditMarkModal({ mark, onClose }: EditMarkModalProps) {
    const [obtained, setObtained] = useState(String(mark.marksObtained));
    const [max, setMax] = useState(String(mark.maxMarks));
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<EditMarkVars, unknown>(
        (vars) => api.put<unknown>(`/teacher/marks/${mark.id}`, vars),
        {
            success: "Mark saved as a draft. Submit it when you are ready.",
            invalidate: ["/teacher/marks"],
            onDone: onClose,
        },
    );

    const errors = {
        obtained: marksObtainedError(obtained, max),
        max: maxMarksError(max),
    };

    // A rejected mark can be saved as it is: saving returns it to Draft so it can be submitted again.
    const hasChanges =
        mark.status === "Rejected" || Number(obtained) !== mark.marksObtained || Number(max) !== mark.maxMarks;

    function submit() {
        setSubmitted(true);
        if (errors.obtained || errors.max || !hasChanges) return;
        mutation.mutate({ marksObtained: Number(obtained), maxMarks: Number(max) });
    }

    return (
        <Modal
            open
            title="Edit mark"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={!hasChanges}>
                        Save as draft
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
                    <p className="font-medium text-slate-900">{mark.studentName.trim() || mark.studentNumber}</p>
                    <p className="text-slate-600">
                        {mark.subjectName} in {mark.examName}
                    </p>
                </div>

                {mark.status === "Rejected" && mark.reviewComment && (
                    <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
                        <p className="font-medium">Rejected by the administrator</p>
                        <p className="mt-1 whitespace-pre-wrap">{mark.reviewComment}</p>
                    </div>
                )}

                <MarkFields
                    obtained={obtained}
                    max={max}
                    onObtained={setObtained}
                    onMax={setMax}
                    obtainedError={submitted ? errors.obtained : undefined}
                    maxError={submitted ? errors.max : undefined}
                />
                <p className="text-xs text-slate-500">
                    Saving puts the mark back to Draft. Submit it afterwards so the administrator can review it.
                </p>
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
