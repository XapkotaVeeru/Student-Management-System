import { formatDateTime } from "../../lib/format";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { ExamDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { PageHeader } from "../../ui/primitives";

const PAGE_SIZE = 20;

export function StudentExamsPage() {
    const { search, debouncedSearch, page, setPage, setSearch } = useSearchPaging();

    const query = usePaged<ExamDto>("/exam", { search: debouncedSearch.trim(), page, pageSize: PAGE_SIZE });

    const columns: Column<ExamDto>[] = [
        { header: "Exam", cell: (exam) => <span className="font-medium text-slate-900">{exam.name}</span> },
        { header: "Type", cell: (exam) => exam.examType },
        { header: "Starts", cell: (exam) => <span className="whitespace-nowrap">{formatDateTime(exam.startDate)}</span> },
        { header: "Ends", cell: (exam) => <span className="whitespace-nowrap">{formatDateTime(exam.endDate)}</span> },
    ];

    return (
        <>
            <PageHeader title="Exams" subtitle="Published exams of your class." />

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search exams..." />
            </FilterBar>

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(exam) => exam.id}
                onPage={setPage}
                emptyTitle="No exams found"
                emptyHint="Exams of your class appear here once their results are published."
            />
        </>
    );
}
