import { useState } from "react";
import { ExamName } from "../../components/ExamName";
import { examOptions, useAllExams } from "../../components/examLookups";
import { MarkScore } from "../../components/MarkScore";
import { StudentName } from "../../components/StudentName";
import { SubjectName } from "../../components/SubjectName";
import { subjectOptions, useAllSubjects } from "../../components/subjectLookups";
import { formatDate } from "../../lib/format";
import { usePaged } from "../../lib/hooks";
import type { MarkDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Badge, PageHeader, statusTone } from "../../ui/primitives";
import { MarkRowActions } from "./MarkRowActions";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
    { value: "Submitted", label: "Submitted (waiting for review)" },
    { value: "Approved", label: "Approved" },
    { value: "Rejected", label: "Rejected" },
    { value: "Draft", label: "Draft" },
];

const KIND_OPTIONS = [
    { value: "regular", label: "Regular marks" },
    { value: "reexam", label: "Re-exam marks" },
];

function kindToParam(kind: string): string {
    if (kind === "reexam") return "true";
    if (kind === "regular") return "false";
    return "";
}

export function MarksReviewPage() {
    const [page, setPage] = useState(1);
    // The screen opens on the marks that are waiting for review.
    const [status, setStatus] = useState("Submitted");
    const [examId, setExamId] = useState("");
    const [subjectId, setSubjectId] = useState("");
    const [kind, setKind] = useState("");

    const exams = useAllExams();
    const subjects = useAllSubjects();

    const query = usePaged<MarkDto>("/admin/marks", {
        status,
        examId,
        subjectId,
        isReExam: kindToParam(kind),
        page,
        pageSize: PAGE_SIZE,
    });

    function change(setter: (value: string) => void) {
        return (value: string) => {
            setter(value);
            setPage(1);
        };
    }

    const columns: Column<MarkDto>[] = [
        { header: "Student", cell: (mark) => <StudentName id={mark.studentId} withNumber /> },
        { header: "Exam", cell: (mark) => <ExamName id={mark.examId} /> },
        { header: "Subject", cell: (mark) => <SubjectName id={mark.subjectId} /> },
        { header: "Marks", cell: (mark) => <MarkScore obtained={mark.marksObtained} max={mark.maxMarks} /> },
        {
            header: "Type",
            cell: (mark) => (mark.isReExam ? <Badge tone="indigo">Re-exam</Badge> : <span className="text-slate-500">Regular</span>),
        },
        {
            header: "Status",
            cell: (mark) => (
                <div className="flex flex-wrap gap-1">
                    <Badge tone={statusTone(mark.status)}>{mark.status}</Badge>
                    {mark.isPublished && <Badge tone="green">Published</Badge>}
                </div>
            ),
        },
        { header: "Updated", cell: (mark) => formatDate(mark.updatedOn) },
        {
            header: "Actions",
            className: "text-right",
            cell: (mark) => <MarkRowActions mark={mark} />,
        },
    ];

    return (
        <>
            <PageHeader
                title="Marks review"
                subtitle="Approve or reject the marks teachers have submitted. Approved re-exam marks are published here."
            />

            <FilterBar>
                <div className="w-60">
                    <SelectField
                        label="Status"
                        value={status}
                        onChange={change(setStatus)}
                        options={STATUS_OPTIONS}
                        placeholder="All statuses"
                    />
                </div>
                <div className="w-56">
                    <SelectField
                        label="Exam"
                        value={examId}
                        onChange={change(setExamId)}
                        options={examOptions(exams.data?.items ?? [])}
                        placeholder="All exams"
                    />
                </div>
                <div className="w-52">
                    <SelectField
                        label="Subject"
                        value={subjectId}
                        onChange={change(setSubjectId)}
                        options={subjectOptions(subjects.data?.items ?? [])}
                        placeholder="All subjects"
                    />
                </div>
                <div className="w-44">
                    <SelectField
                        label="Type"
                        value={kind}
                        onChange={change(setKind)}
                        options={KIND_OPTIONS}
                        placeholder="All"
                    />
                </div>
            </FilterBar>

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(mark) => mark.id}
                onPage={setPage}
                emptyTitle="No marks found"
                emptyHint="Nothing matches these filters. Marks appear here once teachers submit them."
            />
        </>
    );
}
