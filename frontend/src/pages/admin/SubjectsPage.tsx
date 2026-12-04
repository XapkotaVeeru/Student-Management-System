import { useState } from "react";
import { ActiveFilter } from "../../components/ActiveFilter";
import { ToggleActiveButton } from "../../components/ToggleActiveButton";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { SubjectDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { ActiveBadge, Button, PageHeader } from "../../ui/primitives";
import { SubjectFormModal } from "./SubjectFormModal";

const PAGE_SIZE = 20;

export function SubjectsPage() {
    const { search, debouncedSearch, page, setPage, setSearch, resetPage } = useSearchPaging();
    const [status, setStatus] = useState("");
    // undefined = closed, null = creating a new subject, a subject = editing it.
    const [formTarget, setFormTarget] = useState<SubjectDto | null | undefined>(undefined);

    const query = usePaged<SubjectDto>("/subject", {
        isActive: status,
        search: debouncedSearch.trim(),
        page,
        pageSize: PAGE_SIZE,
    });

    const columns: Column<SubjectDto>[] = [
        { header: "Code", cell: (subject) => <span className="font-mono text-xs text-slate-600">{subject.subjectCode}</span> },
        { header: "Subject", cell: (subject) => <span className="font-medium text-slate-900">{subject.name}</span> },
        {
            header: "Description",
            cell: (subject) =>
                subject.description ? (
                    <span className="line-clamp-2 max-w-md text-slate-600">{subject.description}</span>
                ) : (
                    <span className="text-slate-400">-</span>
                ),
        },
        { header: "Status", cell: (subject) => <ActiveBadge active={subject.isActive} /> },
        {
            header: "Actions",
            className: "text-right",
            cell: (subject) => (
                <div className="flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setFormTarget(subject)}>
                        Edit
                    </Button>
                    <ToggleActiveButton
                        path="/subject"
                        id={subject.id}
                        active={subject.isActive}
                        noun="subject"
                        name={subject.name}
                        invalidate={["/subject", "/assignment"]}
                        deactivateHint="It can no longer be linked to classes or assigned to teachers."
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Subjects"
                subtitle="Subjects taught at the school. Link them to classes under Academic setup."
                actions={<Button onClick={() => setFormTarget(null)}>Add subject</Button>}
            />

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search name or code..." />
                <ActiveFilter
                    value={status}
                    onChange={(value) => {
                        setStatus(value);
                        resetPage();
                    }}
                />
            </FilterBar>

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(subject) => subject.id}
                onPage={setPage}
                emptyTitle="No subjects found"
                emptyHint="Add a subject to get started."
            />

            {formTarget !== undefined && (
                <SubjectFormModal
                    key={formTarget?.id ?? "new"}
                    subject={formTarget}
                    onClose={() => setFormTarget(undefined)}
                />
            )}
        </>
    );
}
