import { useState } from "react";
import { ClassName } from "../../components/ClassName";
import { StudentName } from "../../components/StudentName";
import { formatDate } from "../../lib/format";
import { usePaged } from "../../lib/hooks";
import type { PromotionDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Badge, Button, PageHeader, statusTone } from "../../ui/primitives";
import { PromoteStudentModal } from "./PromoteStudentModal";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
    { value: "Pending", label: "Pending" },
    { value: "Approved", label: "Approved" },
    { value: "Rejected", label: "Rejected" },
];

export function PromotionsPage() {
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("");
    const [createOpen, setCreateOpen] = useState(false);

    const query = usePaged<PromotionDto>("/promotion", { status, page, pageSize: PAGE_SIZE });

    const columns: Column<PromotionDto>[] = [
        { header: "Student", cell: (promotion) => <StudentName id={promotion.studentId} withNumber /> },
        { header: "From", cell: (promotion) => <ClassName id={promotion.fromSchoolClassId} /> },
        { header: "To", cell: (promotion) => <ClassName id={promotion.toSchoolClassId} /> },
        { header: "Academic year", cell: (promotion) => promotion.academicYear },
        {
            header: "Status",
            cell: (promotion) => <Badge tone={statusTone(promotion.status)}>{promotion.status}</Badge>,
        },
        { header: "Date", cell: (promotion) => formatDate(promotion.promotionDate) },
    ];

    return (
        <>
            <PageHeader
                title="Promotions"
                subtitle="Move students who passed to the next class."
                actions={<Button onClick={() => setCreateOpen(true)}>Promote student</Button>}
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
                rowKey={(promotion) => promotion.id}
                onPage={setPage}
                emptyTitle="No promotions yet"
                emptyHint="Promote a student once every subject has a published passing result."
            />

            {createOpen && <PromoteStudentModal onClose={() => setCreateOpen(false)} />}
        </>
    );
}
