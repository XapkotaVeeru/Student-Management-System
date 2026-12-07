import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { examOptions, useAllExams } from "../../components/examLookups";
import { displayName } from "../../components/displayName";
import { FormError } from "../../components/FormError";
import { MarkFields } from "../../components/MarkFields";
import { marksObtainedError, maxMarksError } from "../../components/markRules";
import { api } from "../../lib/api";
import { useApiMutation, useList, usePaged } from "../../lib/hooks";
import type { ClassStudentDto, TeacherClassDto, TeacherSubjectDto } from "../../lib/types";
import { requiredError } from "../../lib/validation";
import { FormGrid, SelectField } from "../../ui/forms";
import { Button, Card, EmptyState, ErrorBlock, LoadingBlock, PageHeader } from "../../ui/primitives";

interface EnterMarkVars {
    examId: number;
    studentId: number;
    subjectId: number;
    marksObtained: number;
    maxMarks: number;
}

export function EnterMarksPage() {
    const exams = useAllExams();
    const classes = useList<TeacherClassDto>("/teacher/classes");
    const subjects = useList<TeacherSubjectDto>("/teacher/subjects");

    const [examId, setExamId] = useState("");
    const [studentId, setStudentId] = useState("");
    const [subjectId, setSubjectId] = useState("");
    const [obtained, setObtained] = useState("");
    const [max, setMax] = useState("100");
    const [submitted, setSubmitted] = useState(false);

    // Marks cannot be entered once an exam's results are published.
    const openExams = (exams.data?.items ?? []).filter((exam) => !exam.isPublished);
    const exam = openExams.find((item) => String(item.id) === examId);

    const students = usePaged<ClassStudentDto>(
        `/teacher/classes/${exam?.schoolClassId ?? 0}/students`,
        { pageSize: 100 },
        exam !== undefined,
    );

    const mutation = useApiMutation<EnterMarkVars, unknown>(
        (vars) =>
            api.post<unknown>(`/teacher/exams/${vars.examId}/marks`, {
                studentId: vars.studentId,
                subjectId: vars.subjectId,
                marksObtained: vars.marksObtained,
                maxMarks: vars.maxMarks,
            }),
        {
            success: "Mark saved as a draft. Submit it from My marks.",
            invalidate: ["/teacher/marks"],
            onDone: () => {
                // Keep the exam, subject and maximum so the next student is quick to enter.
                setStudentId("");
                setObtained("");
                setSubmitted(false);
            },
        },
    );

    const examChoices = openExams.map((item) => {
        const className = classes.data?.find((schoolClass) => schoolClass.classId === item.schoolClassId)?.className;
        const base = examOptions([item])[0];
        return className ? { value: base.value, label: `${base.label} - ${className}` } : base;
    });

    const studentChoices = (students.data?.items ?? []).map((student) => ({
        value: String(student.id),
        label: `${displayName(student.firstName, student.lastName, "Name not set")} (${student.studentNumber})`,
    }));

    const subjectChoices = (subjects.data ?? []).map((subject) => ({
        value: String(subject.subjectId),
        label: `${subject.subjectName} (${subject.subjectCode})`,
    }));

    const errors = {
        examId: requiredError(examId, "Exam"),
        studentId: requiredError(studentId, "Student"),
        subjectId: requiredError(subjectId, "Subject"),
        obtained: marksObtainedError(obtained, max),
        max: maxMarksError(max),
    };

    function submit() {
        setSubmitted(true);
        if (Object.values(errors).some((error) => error !== undefined)) return;

        mutation.mutate({
            examId: Number(examId),
            studentId: Number(studentId),
            subjectId: Number(subjectId),
            marksObtained: Number(obtained),
            maxMarks: Number(max),
        });
    }

    const show = (error: string | undefined) => (submitted ? error : undefined);
    const loading = exams.isLoading || classes.isLoading || subjects.isLoading;
    const loadError = exams.isError ? exams.error : classes.isError ? classes.error : subjects.isError ? subjects.error : null;

    return (
        <>
            <PageHeader title="Enter marks" subtitle="Enter one mark for one student and subject. Marks are saved as drafts." />

            <Card className="max-w-3xl">
                {loading ? (
                    <LoadingBlock />
                ) : loadError ? (
                    <ErrorBlock
                        message={loadError.message}
                        onRetry={() => {
                            void exams.refetch();
                            void classes.refetch();
                            void subjects.refetch();
                        }}
                    />
                ) : openExams.length === 0 ? (
                    <EmptyState
                        title="No exams open for marks"
                        hint="Exams of your classes appear here once an administrator creates them and until their results are published."
                    />
                ) : (
                    <form
                        className="p-5"
                        onSubmit={(e: FormEvent) => {
                            e.preventDefault();
                            submit();
                        }}
                    >
                        <FormGrid columns={2}>
                            <SelectField
                                label="Exam"
                                required
                                value={examId}
                                onChange={(value) => {
                                    setExamId(value);
                                    setStudentId("");
                                }}
                                options={examChoices}
                                placeholder="Select an exam"
                                error={show(errors.examId)}
                            />
                            <SelectField
                                label="Subject"
                                required
                                value={subjectId}
                                onChange={setSubjectId}
                                options={subjectChoices}
                                placeholder={subjectChoices.length === 0 ? "No subjects assigned" : "Select a subject"}
                                disabled={subjectChoices.length === 0}
                                error={show(errors.subjectId)}
                            />
                            <SelectField
                                label="Student"
                                required
                                value={studentId}
                                onChange={setStudentId}
                                options={studentChoices}
                                placeholder={
                                    exam ? (students.isLoading ? "Loading students..." : "Select a student") : "Choose an exam first"
                                }
                                disabled={!exam || students.isLoading}
                                hint={
                                    exam && !students.isLoading && studentChoices.length === 0
                                        ? "This class has no active students."
                                        : undefined
                                }
                                error={show(errors.studentId)}
                            />
                        </FormGrid>

                        <div className="mt-4">
                            <MarkFields
                                obtained={obtained}
                                max={max}
                                onObtained={setObtained}
                                onMax={setMax}
                                obtainedError={show(errors.obtained)}
                                maxError={show(errors.max)}
                            />
                        </div>

                        <FormError message={mutation.error?.message} />

                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            <Button type="submit" loading={mutation.isPending}>
                                Save mark
                            </Button>
                            <p className="text-sm text-slate-500">
                                Review and submit your drafts in{" "}
                                <Link to="/teacher/marks" className="font-medium text-indigo-600 hover:underline">
                                    My marks
                                </Link>
                                .
                            </p>
                        </div>
                    </form>
                )}
            </Card>
        </>
    );
}
