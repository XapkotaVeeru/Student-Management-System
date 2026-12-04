import { useState } from "react";
import type { FormEvent } from "react";
import { classOptions, useActiveClasses } from "../../components/classLookups";
import { FormError } from "../../components/FormError";
import { useActiveSubjects } from "../../components/subjectLookups";
import { teacherOptions, useActiveTeachers } from "../../components/teacherLookups";
import { api } from "../../lib/api";
import { useApiMutation, useList } from "../../lib/hooks";
import type { ClassSubjectDto, TeacherAssignmentDto } from "../../lib/types";
import { requiredError } from "../../lib/validation";
import { FormGrid, SelectField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface AddTeacherAssignmentVars {
    teacherId: number;
    schoolClassId: number;
    subjectId: number;
}

interface AddTeacherAssignmentModalProps {
    // Values chosen in the screen's filters (may be empty).
    initialTeacherId: string;
    initialClassId: string;
    onClose: () => void;
}

export function AddTeacherAssignmentModal({
    initialTeacherId,
    initialClassId,
    onClose,
}: AddTeacherAssignmentModalProps) {
    const teachers = useActiveTeachers();
    const classes = useActiveClasses();
    const activeSubjects = useActiveSubjects();

    const [chosenTeacher, setChosenTeacher] = useState(initialTeacherId);
    const [chosenClass, setChosenClass] = useState(initialClassId);
    const [subjectId, setSubjectId] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const teacherChoices = teacherOptions(teachers.data?.items ?? []);
    const classChoices = classOptions(classes.data?.items ?? []);
    // A preselected teacher or class may be inactive, and then it is not a valid choice.
    const teacherId = teacherChoices.some((option) => option.value === chosenTeacher) ? chosenTeacher : "";
    const classId = classChoices.some((option) => option.value === chosenClass) ? chosenClass : "";

    // Only the subjects linked to the chosen class can be assigned.
    const links = useList<ClassSubjectDto>("/assignment/class-subject", { classId }, classId !== "");
    // Subjects this teacher already has in this class are left out.
    const existing = useList<TeacherAssignmentDto>(
        "/assignment/teacher",
        { teacherId, classId },
        teacherId !== "" && classId !== "",
    );

    const activeSubjectIds = new Set((activeSubjects.data?.items ?? []).map((subject) => subject.id));
    const takenIds = new Set((existing.data ?? []).map((assignment) => assignment.subjectId));
    const availableLinks = (links.data ?? []).filter(
        (link) => (!activeSubjects.data || activeSubjectIds.has(link.subjectId)) && !takenIds.has(link.subjectId),
    );
    const subjectChoices = availableLinks.map((link) => ({
        value: String(link.subjectId),
        label: `${link.subjectName} (${link.subjectCode})`,
    }));

    const mutation = useApiMutation<AddTeacherAssignmentVars, unknown>(
        (vars) => api.post<unknown>("/assignment/teacher", vars),
        {
            success: "Teacher assigned",
            invalidate: ["/assignment"],
            onDone: onClose,
        },
    );

    const errors = {
        teacherId: requiredError(teacherId, "Teacher"),
        classId: requiredError(classId, "Class"),
        subjectId: requiredError(subjectId, "Subject"),
    };

    function submit() {
        setSubmitted(true);
        if (errors.teacherId || errors.classId || errors.subjectId) return;
        mutation.mutate({
            teacherId: Number(teacherId),
            schoolClassId: Number(classId),
            subjectId: Number(subjectId),
        });
    }

    const loadingSubjects = links.isLoading || activeSubjects.isLoading || existing.isLoading;
    const noSubjectsLinked = classId !== "" && !links.isLoading && (links.data ?? []).length === 0;
    const nothingLeft = classId !== "" && !loadingSubjects && !noSubjectsLinked && subjectChoices.length === 0;

    let subjectHint: string | undefined;
    if (noSubjectsLinked) {
        subjectHint = "No subjects are linked to this class yet. Link them in the Class subjects tab first.";
    } else if (nothingLeft) {
        subjectHint = "This teacher already teaches every linked subject in this class.";
    }

    return (
        <Modal
            open
            title="Assign a teacher"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={noSubjectsLinked || nothingLeft}>
                        Assign teacher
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
                        label="Teacher"
                        required
                        value={teacherId}
                        onChange={(value) => {
                            setChosenTeacher(value);
                            setSubjectId("");
                        }}
                        options={teacherChoices}
                        placeholder={teachers.isLoading ? "Loading teachers..." : "Select a teacher"}
                        disabled={teachers.isLoading}
                        error={submitted ? errors.teacherId : undefined}
                    />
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
                        options={subjectChoices}
                        placeholder={classId ? "Select a subject" : "Choose a class first"}
                        disabled={classId === "" || loadingSubjects}
                        hint={subjectHint}
                        error={submitted ? errors.subjectId : undefined}
                    />
                </FormGrid>
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
