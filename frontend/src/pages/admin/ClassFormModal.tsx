import { useState } from "react";
import type { FormEvent } from "react";
import { FormError } from "../../components/FormError";
import { maxLengthError } from "../../components/formRules";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { ClassDto } from "../../lib/types";
import { firstError, requiredError } from "../../lib/validation";
import { FormGrid, TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ClassFormVars {
    name: string;
    academicYear: string;
}

interface ClassFormModalProps {
    // null = create a new class, otherwise edit this one.
    schoolClass: ClassDto | null;
    onClose: () => void;
}

export function ClassFormModal({ schoolClass, onClose }: ClassFormModalProps) {
    const isEdit = schoolClass !== null;

    const [name, setName] = useState(schoolClass?.name ?? "");
    const [academicYear, setAcademicYear] = useState(schoolClass?.academicYear ?? "");
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<ClassFormVars, unknown>(
        (vars) =>
            schoolClass
                ? api.put<unknown>(`/class/${schoolClass.id}`, vars)
                : api.post<unknown>("/class", vars),
        {
            success: isEdit ? "Class updated" : "Class created",
            invalidate: ["/class", "/assignment"],
            onDone: onClose,
        },
    );

    const errors = {
        name: firstError(requiredError(name, "Class name"), maxLengthError(name, "Class name", 50)),
        academicYear: firstError(
            requiredError(academicYear, "Academic year"),
            maxLengthError(academicYear, "Academic year", 20),
        ),
    };

    const hasChanges =
        !schoolClass || name.trim() !== schoolClass.name || academicYear.trim() !== schoolClass.academicYear;

    function submit() {
        setSubmitted(true);
        if (errors.name || errors.academicYear || !hasChanges) return;
        mutation.mutate({ name: name.trim(), academicYear: academicYear.trim() });
    }

    return (
        <Modal
            open
            title={isEdit ? "Edit class" : "Add class"}
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={!hasChanges}>
                        {isEdit ? "Save changes" : "Create class"}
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
                <FormGrid>
                    <TextField
                        label="Class name"
                        required
                        value={name}
                        onChange={setName}
                        placeholder="For example Grade 5 A"
                        error={submitted ? errors.name : undefined}
                    />
                    <TextField
                        label="Academic year"
                        required
                        value={academicYear}
                        onChange={setAcademicYear}
                        placeholder="For example 2026"
                        hint="The same class name can exist once per academic year."
                        error={submitted ? errors.academicYear : undefined}
                    />
                </FormGrid>
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
