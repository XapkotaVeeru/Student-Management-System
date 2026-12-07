import { useState } from "react";
import { examOptions, useAllExams } from "../../components/examLookups";
import { MarkScore } from "../../components/MarkScore";
import { formatDate } from "../../lib/format";
import { usePaged } from "../../lib/hooks";
import type { TeacherMarkDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Badge, PageHeader, statusTone } from "../../ui/primitives";
import { MyMarkActions } from "./MyMarkActions";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
    { value: "Draft", label: "Draft" },
    { value: "Submitted", label: "Submitted" },
    { value: "Approved", label: "Approved" },
    { value: "Rejected", label: "Rejected" },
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

export function MyMarksPage() {
    const [page, setPage] = useState(1);
    const [examId, setExamId] = useState("");
    const [status, setStatus] = useState("");
    const [kind, setKind] = useState("");

    const exams = useAllExams();

    const query = usePaged<TeacherMarkDto>("/teacher/marks", {
        examId,
        status,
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

    const columns: Column<TeacherMarkDto>[] = [
        {
            header: "Student",
            cell: (mark) => (
                <div>
                    <p className="font-medium text-slate-900">{mark.studentName.trim() || "Name not set"}</p>
                    <p className="text-xs text-slate-500">{mark.studentNumber}</p>
                </div>
            ),
        },
        { header: "Exam", cell: (mark) => mark.examName },
        { header: "Subject", cell: (mark) => mark.subjectName },
        { header: "Marks", cell: (mark) => <MarkScore obtained={mark.marksObtained} max={mark.maxMarks} /> },
        {
            header: "Type",
            cell: (mark) =>
                mark.isReExam ? <Badge tone="indigo">Re-exam</Badge> : <span className="text-slate-500">Regular</span>,
        },
        {
            header: "Status",
            cell: (mark) => (
                <div>
                    <div className="flex flex-wrap gap-1">
                        <Badge tone={statusTone(mark.status)}>{mark.status}</Badge>
                        {mark.isPublished && <Badge tone="green">Published</Badge>}
                    </div>
                    {mark.status === "Rejected" && mark.reviewComment && (
                        <p className="mt-1 max-w-[16rem] text-xs text-red-600">{mark.reviewComment}</p>
                    )}
                </div>
            ),
        },
        { header: "Updated", cell: (mark) => formatDate(mark.updatedOn) },
        { header: "Actions", className: "text-right", cell: (mark) => <MyMarkActions mark={mark} /> },
    ];

    return (
        <>
            <PageHeader
                title="My marks"
                subtitle="Edit and submit your drafts. Rejected marks show the administrator's comment: correct them, then submit again."
            />

            <FilterBar>
                <div className="w-60">
                    <SelectField
                        label="Exam"
                        value={examId}
                        onChange={change(setExamId)}
                        options={examOptions(exams.data?.items ?? [])}
                        placeholder="All exams"
                    />
                </div>
                <div className="w-44">
                    <SelectField
                        label="Status"
                        value={status}
                        onChange={change(setStatus)}
                        options={STATUS_OPTIONS}
                        placeholder="All statuses"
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
                emptyHint="Marks you enter appear here. Use Enter marks to add one."
            />
        </>
    );
}
