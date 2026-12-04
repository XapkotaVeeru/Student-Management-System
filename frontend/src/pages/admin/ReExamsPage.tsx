import { useState } from "react";
import { ExamName } from "../../components/ExamName";
import { examOptions, useAllExams } from "../../components/examLookups";
import { StudentName } from "../../components/StudentName";
import { SubjectName } from "../../components/SubjectName";
import { subjectOptions, useAllSubjects } from "../../components/subjectLookups";
import { formatDateTime } from "../../lib/format";
import { usePaged } from "../../lib/hooks";
import type { ReExamDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Badge, Button, PageHeader, statusTone } from "../../ui/primitives";
import { ReviewReExamModal } from "./ReviewReExamModal";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
    { value: "Pending", label: "Pending" },
    { value: "Approved", label: "Approved" },
    { value: "Rejected", label: "Rejected" },
    { value: "Completed", label: "Completed" },
];

export function ReExamsPage() {
    const [page, setPage] = useState(1);
    // The screen opens on the applications that are waiting for a decision.
    const [status, setStatus] = useState("Pending");
    const [examId, setExamId] = useState("");
    const [subjectId, setSubjectId] = useState("");
    const [reviewTarget, setReviewTarget] = useState<ReExamDto | null>(null);

    const exams = useAllExams();
    const subjects = useAllSubjects();

    const query = usePaged<ReExamDto>("/admin/re-exams", {
        status,
        examId,
        subjectId,
        page,
        pageSize: PAGE_SIZE,
    });

    function change(setter: (value: string) => void) {
        return (value: string) => {
            setter(value);
            setPage(1);
        };
    }

    const columns: Column<ReExamDto>[] = [
        { header: "Student", cell: (application) => <StudentName id={application.studentId} withNumber /> },
        { header: "Exam", cell: (application) => <ExamName id={application.examId} /> },
        { header: "Subject", cell: (application) => <SubjectName id={application.subjectId} /> },
        {
            header: "Reason",
            cell: (application) => (
                <span className="line-clamp-2 max-w-xs text-slate-600">{application.reason || "-"}</span>
            ),
        },
        {
            header: "Status",
            cell: (application) => (
                <div>
                    <Badge tone={statusTone(application.status)}>{application.status}</Badge>
                    {application.comment && (
                        <p className="mt-1 line-clamp-2 max-w-[14rem] text-xs text-slate-500">{application.comment}</p>
                    )}
                </div>
            ),
        },
        { header: "Applied", cell: (application) => formatDateTime(application.appliedAt) },
        {
            header: "Actions",
            className: "text-right",
            cell: (application) =>
                application.status === "Pending" ? (
                    <div className="flex justify-end">
                        <Button size="sm" onClick={() => setReviewTarget(application)}>
                            Review
                        </Button>
                    </div>
                ) : (
                    <span className="text-slate-400">-</span>
                ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Re-exam applications"
                subtitle="Students who failed a published result can apply for a re-exam. Approved applications go to the teacher for a new mark."
            />

            <FilterBar>
                <div className="w-48">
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
            </FilterBar>

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(application) => application.id}
                onPage={setPage}
                emptyTitle="No applications found"
                emptyHint="Nothing matches these filters."
            />

            {reviewTarget && (
                <ReviewReExamModal
                    key={reviewTarget.id}
                    application={reviewTarget}
                    onClose={() => setReviewTarget(null)}
                />
            )}
        </>
    );
}
