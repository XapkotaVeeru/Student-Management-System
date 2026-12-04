import { useState } from "react";
import type { FormEvent } from "react";
import { classChoices, useActiveClasses, useAllClasses } from "../../components/classLookups";
import { FormError } from "../../components/FormError";
import { maxLengthError } from "../../components/formRules";
import { api } from "../../lib/api";
import { isoToLocalInput, localInputToIso } from "../../lib/format";
import { useApiMutation } from "../../lib/hooks";
import type { ExamDto } from "../../lib/types";
import { firstError, requiredError } from "../../lib/validation";
import { FormGrid, SelectField, TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ExamFormVars {
    name: string;
    examType: string;
    startDate: string;
    endDate: string;
    schoolClassId: number;
}

interface ExamFormModalProps {
    // null = create a new exam, otherwise edit this one.
    exam: ExamDto | null;
    onClose: () => void;
}

export function ExamFormModal({ exam, onClose }: ExamFormModalProps) {
    const isEdit = exam !== null;

    const activeClasses = useActiveClasses();
    const allClasses = useAllClasses();

    const [name, setName] = useState(exam?.name ?? "");
    const [examType, setExamType] = useState(exam?.examType ?? "");
    const [start, setStart] = useState(exam ? isoToLocalInput(exam.startDate) : "");
    const [end, setEnd] = useState(exam ? isoToLocalInput(exam.endDate) : "");
    const [classId, setClassId] = useState(exam ? String(exam.schoolClassId) : "");
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<ExamFormVars, unknown>(
        (vars) => (exam ? api.put<unknown>(`/exam/${exam.id}`, vars) : api.post<unknown>("/exam", vars)),
        {
            success: isEdit ? "Exam updated" : "Exam created",
            invalidate: ["/exam"],
            onDone: onClose,
        },
    );

    const errors = {
        name: firstError(requiredError(name, "Exam name"), maxLengthError(name, "Exam name", 100)),
        examType: firstError(requiredError(examType, "Exam type"), maxLengthError(examType, "Exam type", 50)),
        start: requiredError(start, "Start date"),
        end: firstError(
            requiredError(end, "End date"),
            start && end && new Date(end) < new Date(start) ? "End date cannot be before the start date" : undefined,
        ),
        classId: requiredError(classId, "Class"),
    };

    const hasChanges =
        !exam ||
        name.trim() !== exam.name ||
        examType.trim() !== exam.examType ||
        start !== isoToLocalInput(exam.startDate) ||
        end !== isoToLocalInput(exam.endDate) ||
        classId !== String(exam.schoolClassId);

    function submit() {
        setSubmitted(true);
        if (Object.values(errors).some((error) => error !== undefined) || !hasChanges) return;

        mutation.mutate({
            name: name.trim(),
            examType: examType.trim(),
            startDate: localInputToIso(start),
            endDate: localInputToIso(end),
            schoolClassId: Number(classId),
        });
    }

    const show = (error: string | undefined) => (submitted ? error : undefined);

    return (
        <Modal
            open
            wide
            title={isEdit ? "Edit exam" : "Add exam"}
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={!hasChanges}>
                        {isEdit ? "Save changes" : "Create exam"}
                    </Button>
                </>
            }
        >
            <form
                onSubmit={(e: FormEvent) => {
                    e.preventDefault();
                    submit();
                }}
            >
                <FormGrid columns={2}>
                    <TextField
                        label="Exam name"
                        required
                        value={name}
                        onChange={setName}
                        placeholder="For example Mid-term 2026"
                        error={show(errors.name)}
                    />
                    <TextField
                        label="Exam type"
                        required
                        value={examType}
                        onChange={setExamType}
                        placeholder="For example Midterm, Final, Quiz"
                        error={show(errors.examType)}
                    />
                    <TextField
                        label="Starts"
                        type="datetime-local"
                        required
                        value={start}
                        onChange={setStart}
                        error={show(errors.start)}
                    />
                    <TextField
                        label="Ends"
                        type="datetime-local"
                        required
                        value={end}
                        onChange={setEnd}
                        error={show(errors.end)}
                    />
                    <SelectField
                        label="Class"
                        required
                        value={classId}
                        onChange={setClassId}
                        options={classChoices(
                            activeClasses.data?.items ?? [],
                            allClasses.data?.items ?? [],
                            exam ? exam.schoolClassId : null,
                        )}
                        placeholder={activeClasses.isLoading ? "Loading classes..." : "Select a class"}
                        disabled={activeClasses.isLoading}
                        hint={isEdit ? "The class cannot change once marks have been entered." : undefined}
                        error={show(errors.classId)}
                    />
                </FormGrid>
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
