import { useState } from "react";
import type { FormEvent } from "react";
import { FormError } from "../../components/FormError";
import { maxLengthError } from "../../components/formRules";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { SubjectDto } from "../../lib/types";
import { firstError, requiredError } from "../../lib/validation";
import { FormGrid, TextAreaField, TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface SubjectFormVars {
    name: string;
    description: string;
    subjectCode: string;
}

interface SubjectFormModalProps {
    // null = create a new subject, otherwise edit this one.
    subject: SubjectDto | null;
    onClose: () => void;
}

export function SubjectFormModal({ subject, onClose }: SubjectFormModalProps) {
    const isEdit = subject !== null;

    const [name, setName] = useState(subject?.name ?? "");
    const [subjectCode, setSubjectCode] = useState(subject?.subjectCode ?? "");
    const [description, setDescription] = useState(subject?.description ?? "");
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<SubjectFormVars, unknown>(
        (vars) =>
            subject ? api.put<unknown>(`/subject/${subject.id}`, vars) : api.post<unknown>("/subject", vars),
        {
            success: isEdit ? "Subject updated" : "Subject created",
            invalidate: ["/subject", "/assignment"],
            onDone: onClose,
        },
    );

    const errors = {
        name: firstError(requiredError(name, "Subject name"), maxLengthError(name, "Subject name", 100)),
        subjectCode: firstError(requiredError(subjectCode, "Subject code"), maxLengthError(subjectCode, "Subject code", 20)),
        description: maxLengthError(description, "Description", 500),
    };

    const hasChanges =
        !subject ||
        name.trim() !== subject.name ||
        subjectCode.trim() !== subject.subjectCode ||
        description.trim() !== subject.description;

    function submit() {
        setSubmitted(true);
        if (errors.name || errors.subjectCode || errors.description || !hasChanges) return;
        mutation.mutate({
            name: name.trim(),
            subjectCode: subjectCode.trim(),
            description: description.trim(),
        });
    }

    return (
        <Modal
            open
            title={isEdit ? "Edit subject" : "Add subject"}
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={!hasChanges}>
                        {isEdit ? "Save changes" : "Create subject"}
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
                        label="Subject name"
                        required
                        value={name}
                        onChange={setName}
                        placeholder="For example Mathematics"
                        error={submitted ? errors.name : undefined}
                    />
                    <TextField
                        label="Subject code"
                        required
                        value={subjectCode}
                        onChange={setSubjectCode}
                        placeholder="For example MATH101"
                        hint="Each subject code must be unique."
                        error={submitted ? errors.subjectCode : undefined}
                    />
                    <TextAreaField
                        label="Description"
                        value={description}
                        onChange={setDescription}
                        hint="Optional"
                        error={submitted ? errors.description : undefined}
                    />
                </FormGrid>
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
