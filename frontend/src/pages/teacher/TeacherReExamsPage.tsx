import { useState } from "react";
import { formatDateTime } from "../../lib/format";
import { usePaged } from "../../lib/hooks";
import type { TeacherReExamDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { PagedTable } from "../../ui/DataTable";
import { Button, PageHeader } from "../../ui/primitives";
import { ReExamMarkModal } from "./ReExamMarkModal";

const PAGE_SIZE = 20;

export function TeacherReExamsPage() {
    const [page, setPage] = useState(1);
    const [target, setTarget] = useState<TeacherReExamDto | null>(null);

    const query = usePaged<TeacherReExamDto>("/teacher/re-exams", { page, pageSize: PAGE_SIZE });

    const columns: Column<TeacherReExamDto>[] = [
        {
            header: "Student",
            cell: (application) => (
                <div>
                    <p className="font-medium text-slate-900">{application.studentName.trim() || "Name not set"}</p>
                    <p className="text-xs text-slate-500">{application.studentNumber}</p>
                </div>
            ),
        },
        { header: "Exam", cell: (application) => application.examName },
        { header: "Subject", cell: (application) => application.subjectName },
        {
            header: "Reason",
            cell: (application) => (
                <span className="line-clamp-2 max-w-xs text-slate-600">{application.reason || "-"}</span>
            ),
        },
        { header: "Applied", cell: (application) => formatDateTime(application.appliedAt) },
        {
            header: "Actions",
            className: "text-right",
            cell: (application) => (
                <div className="flex justify-end">
                    <Button size="sm" onClick={() => setTarget(application)}>
                        Enter mark
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Re-exams"
                subtitle="Re-exam applications approved by the administrator. Enter the new mark here, then submit it from My marks."
            />

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(application) => application.applicationId}
                onPage={setPage}
                emptyTitle="No re-exams waiting"
                emptyHint="Approved re-exam applications for your subjects appear here."
            />

            {target && (
                <ReExamMarkModal
                    key={target.applicationId}
                    application={target}
                    onClose={() => setTarget(null)}
                />
            )}
        </>
    );
}
