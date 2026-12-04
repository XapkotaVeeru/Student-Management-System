import { useState } from "react";
import type { FormEvent } from "react";
import { classOptions, useActiveClasses } from "../../components/classLookups";
import { displayName } from "../../components/displayName";
import { FormError } from "../../components/FormError";
import { api } from "../../lib/api";
import { useApiMutation, usePaged } from "../../lib/hooks";
import type { StudentDto } from "../../lib/types";
import { requiredError } from "../../lib/validation";
import { FormGrid, SelectField, TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface PromoteVars {
    studentId: number;
    fromSchoolClassId: number;
    toSchoolClassId: number;
    academicYear: number;
}

export function PromoteStudentModal({ onClose }: { onClose: () => void }) {
    const classes = useActiveClasses();

    const [fromClassId, setFromClassId] = useState("");
    const [studentId, setStudentId] = useState("");
    const [toClassId, setToClassId] = useState("");
    const [year, setYear] = useState(String(new Date().getFullYear()));
    const [submitted, setSubmitted] = useState(false);

    // The students of the class they are promoted from.
    const students = usePaged<StudentDto>(
        "/student",
        { schoolClassId: fromClassId, isActive: true, pageSize: 100 },
        fromClassId !== "",
    );

    const mutation = useApiMutation<PromoteVars, unknown>(
        (vars) => api.post<unknown>("/promotion", vars),
        {
            success: "Promotion created",
            invalidate: ["/promotion"],
            onDone: onClose,
        },
    );

    const allClasses = classOptions(classes.data?.items ?? []);
    const toChoices = allClasses.filter((option) => option.value !== fromClassId);
    const studentChoices = (students.data?.items ?? []).map((student) => ({
        value: String(student.id),
        label: `${displayName(student.firstName, student.lastName, "Name not set")} (${student.studentNumber})`,
    }));

    const yearNumber = Number(year);
    const errors = {
        fromClassId: requiredError(fromClassId, "Current class"),
        studentId: requiredError(studentId, "Student"),
        toClassId: requiredError(toClassId, "New class"),
        year:
            Number.isInteger(yearNumber) && yearNumber >= 2000 && yearNumber <= 2100
                ? undefined
                : "Enter a year between 2000 and 2100",
    };

    function submit() {
        setSubmitted(true);
        if (Object.values(errors).some((error) => error !== undefined)) return;

        mutation.mutate({
            studentId: Number(studentId),
            fromSchoolClassId: Number(fromClassId),
            toSchoolClassId: Number(toClassId),
            academicYear: yearNumber,
        });
    }

    const show = (error: string | undefined) => (submitted ? error : undefined);
    const noStudents = fromClassId !== "" && !students.isLoading && studentChoices.length === 0;

    return (
        <Modal
            open
            wide
            title="Promote a student"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending}>
                        Promote student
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
                <p className="mb-4 text-sm text-slate-600">
                    A student can be promoted when every subject of the class has a published result and each is at
                    least 40%. The server checks this and explains if the student does not qualify yet.
                </p>
                <FormGrid columns={2}>
                    <SelectField
                        label="Current class"
                        required
                        value={fromClassId}
                        onChange={(value) => {
                            setFromClassId(value);
                            setStudentId("");
                            if (value === toClassId) setToClassId("");
                        }}
                        options={allClasses}
                        placeholder={classes.isLoading ? "Loading classes..." : "Select a class"}
                        disabled={classes.isLoading}
                        error={show(errors.fromClassId)}
                    />
                    <SelectField
                        label="Student"
                        required
                        value={studentId}
                        onChange={setStudentId}
                        options={studentChoices}
                        placeholder={fromClassId ? (students.isLoading ? "Loading students..." : "Select a student") : "Choose a class first"}
                        disabled={fromClassId === "" || students.isLoading}
                        hint={noStudents ? "This class has no active students." : undefined}
                        error={show(errors.studentId)}
                    />
                    <SelectField
                        label="New class"
                        required
                        value={toClassId}
                        onChange={setToClassId}
                        options={toChoices}
                        placeholder="Select the next class"
                        disabled={classes.isLoading}
                        error={show(errors.toClassId)}
                    />
                    <TextField
                        label="Academic year"
                        type="number"
                        required
                        value={year}
                        onChange={setYear}
                        min={2000}
                        max={2100}
                        hint="The year that is being completed, for example 2026"
                        error={show(errors.year)}
                    />
                </FormGrid>
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
