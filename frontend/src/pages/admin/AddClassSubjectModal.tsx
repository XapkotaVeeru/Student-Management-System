import { useState } from "react";
import type { FormEvent } from "react";
import { classOptions, useActiveClasses } from "../../components/classLookups";
import { FormError } from "../../components/FormError";
import { subjectOptions, useActiveSubjects } from "../../components/subjectLookups";
import { api } from "../../lib/api";
import { useApiMutation, useList } from "../../lib/hooks";
import type { ClassSubjectDto } from "../../lib/types";
import { requiredError } from "../../lib/validation";
import { FormGrid, SelectField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface AddClassSubjectVars {
    schoolClassId: number;
    subjectId: number;
}

interface AddClassSubjectModalProps {
    // The class chosen in the screen's filter (may be empty).
    initialClassId: string;
    onClose: () => void;
}

export function AddClassSubjectModal({ initialClassId, onClose }: AddClassSubjectModalProps) {
    const classes = useActiveClasses();
    const subjects = useActiveSubjects();

    const [chosenClass, setChosenClass] = useState(initialClassId);
    const [subjectId, setSubjectId] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const classChoices = classOptions(classes.data?.items ?? []);
    // The preselected class may be inactive, and then it is not a valid choice.
    const classId = classChoices.some((option) => option.value === chosenClass) ? chosenClass : "";

    // Subjects already linked to the chosen class are left out of the list.
    const links = useList<ClassSubjectDto>("/assignment/class-subject", { classId }, classId !== "");
    const linkedIds = new Set((links.data ?? []).map((link) => link.subjectId));
    const availableSubjects = (subjects.data?.items ?? []).filter((subject) => !linkedIds.has(subject.id));

    const mutation = useApiMutation<AddClassSubjectVars, unknown>(
        (vars) => api.post<unknown>("/assignment/class-subject", vars),
        {
            success: "Subject linked to the class",
            invalidate: ["/assignment"],
            onDone: onClose,
        },
    );

    const errors = {
        classId: requiredError(classId, "Class"),
        subjectId: requiredError(subjectId, "Subject"),
    };

    function submit() {
        setSubmitted(true);
        if (errors.classId || errors.subjectId) return;
        mutation.mutate({ schoolClassId: Number(classId), subjectId: Number(subjectId) });
    }

    const nothingToAdd = classId !== "" && !links.isLoading && !subjects.isLoading && availableSubjects.length === 0;

    return (
        <Modal
            open
            title="Link a subject to a class"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={nothingToAdd}>
                        Link subject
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
                    <SelectField
                        label="Class"
                        required
                        value={classId}
                        onChange={(value) => {
                            setChosenClass(value);
                            setSubjectId("");
                        }}
                        options={classChoices}
                        placeholder={classes.isLoading ? "Loading classes..." : "Select a class"}
                        disabled={classes.isLoading}
                        error={submitted ? errors.classId : undefined}
                    />
                    <SelectField
                        label="Subject"
                        required
                        value={subjectId}
                        onChange={setSubjectId}
                        options={subjectOptions(availableSubjects)}
                        placeholder={classId ? "Select a subject" : "Choose a class first"}
                        disabled={classId === "" || links.isLoading || subjects.isLoading}
                        hint={nothingToAdd ? "Every active subject is already linked to this class." : undefined}
                        error={submitted ? errors.subjectId : undefined}
                    />
                </FormGrid>
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
