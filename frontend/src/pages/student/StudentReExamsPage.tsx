import { useState } from "react";
import { formatDateTime } from "../../lib/format";
import { usePaged } from "../../lib/hooks";
import type { MyReExamDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Badge, PageHeader, statusTone } from "../../ui/primitives";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
    { value: "Pending", label: "Pending" },
    { value: "Approved", label: "Approved" },
    { value: "Rejected", label: "Rejected" },
    { value: "Completed", label: "Completed" },
];

export function StudentReExamsPage() {
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("");

    const query = usePaged<MyReExamDto>("/student/re-exams", { status, page, pageSize: PAGE_SIZE });

    const columns: Column<MyReExamDto>[] = [
        { header: "Exam", cell: (application) => <span className="font-medium text-slate-900">{application.examName}</span> },
        { header: "Subject", cell: (application) => application.subjectName },
        {
            header: "Your reason",
            cell: (application) => (
                <span className="line-clamp-2 max-w-xs text-slate-600">{application.reason || "-"}</span>
            ),
        },
        {
            header: "Status",
            cell: (application) => <Badge tone={statusTone(application.status)}>{application.status}</Badge>,
        },
        { header: "Applied", cell: (application) => <span className="whitespace-nowrap">{formatDateTime(application.appliedAt)}</span> },
        {
            header: "Decision",
            cell: (application) =>
                application.reviewedAt ? (
                    <div className="max-w-xs">
                        <p className="whitespace-nowrap text-xs text-slate-500">{formatDateTime(application.reviewedAt)}</p>
                        {application.comment && <p className="line-clamp-2 text-slate-600">{application.comment}</p>}
                    </div>
                ) : (
                    <span className="text-slate-400">Waiting</span>
                ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Re-exam applications"
                subtitle="Apply for a re-exam from a failed result under Results. Track your applications here."
            />

            <FilterBar>
                <div className="w-48">
                    <SelectField
                        label="Status"
                        value={status}
                        onChange={(value) => {
                            setStatus(value);
                            setPage(1);
                        }}
                        options={STATUS_OPTIONS}
                        placeholder="All statuses"
                    />
                </div>
            </FilterBar>

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(application) => application.id}
                onPage={setPage}
                emptyTitle="No applications"
                emptyHint="You have not applied for a re-exam yet."
            />
        </>
    );
}
