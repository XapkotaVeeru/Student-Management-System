import { useState } from "react";
import { formatDate } from "../../lib/format";
import { usePaged } from "../../lib/hooks";
import type { MyPromotionDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { PagedTable } from "../../ui/DataTable";
import { Badge, PageHeader, statusTone } from "../../ui/primitives";

const PAGE_SIZE = 20;

export function StudentPromotionsPage() {
    const [page, setPage] = useState(1);

    const query = usePaged<MyPromotionDto>("/student/promotions", { page, pageSize: PAGE_SIZE });

    const columns: Column<MyPromotionDto>[] = [
        { header: "From", cell: (promotion) => promotion.fromClassName },
        { header: "To", cell: (promotion) => <span className="font-medium text-slate-900">{promotion.toClassName}</span> },
        { header: "Academic year", cell: (promotion) => promotion.academicYear },
        {
            header: "Status",
            cell: (promotion) => <Badge tone={statusTone(promotion.status)}>{promotion.status}</Badge>,
        },
        { header: "Date", cell: (promotion) => formatDate(promotion.promotionDate) },
    ];

    return (
        <>
            <PageHeader title="Promotions" subtitle="Your moves to a higher class." />

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(promotion) => promotion.id}
                onPage={setPage}
                emptyTitle="No promotions yet"
                emptyHint="When you are promoted to the next class, it appears here."
            />
        </>
    );
}
