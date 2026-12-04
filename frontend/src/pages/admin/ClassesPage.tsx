import { useState } from "react";
import { ActiveFilter } from "../../components/ActiveFilter";
import { ToggleActiveButton } from "../../components/ToggleActiveButton";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { ClassDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { ActiveBadge, Button, PageHeader } from "../../ui/primitives";
import { ClassFormModal } from "./ClassFormModal";

const PAGE_SIZE = 20;

export function ClassesPage() {
    const { search, debouncedSearch, page, setPage, setSearch, resetPage } = useSearchPaging();
    const [status, setStatus] = useState("");
    // undefined = closed, null = creating a new class, a class = editing it.
    const [formTarget, setFormTarget] = useState<ClassDto | null | undefined>(undefined);

    const query = usePaged<ClassDto>("/class", {
        isActive: status,
        search: debouncedSearch.trim(),
        page,
        pageSize: PAGE_SIZE,
    });

    const columns: Column<ClassDto>[] = [
        { header: "Class", cell: (schoolClass) => <span className="font-medium text-slate-900">{schoolClass.name}</span> },
        { header: "Academic year", cell: (schoolClass) => schoolClass.academicYear },
        { header: "Status", cell: (schoolClass) => <ActiveBadge active={schoolClass.isActive} /> },
        {
            header: "Actions",
            className: "text-right",
            cell: (schoolClass) => (
                <div className="flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setFormTarget(schoolClass)}>
                        Edit
                    </Button>
                    <ToggleActiveButton
                        path="/class"
                        id={schoolClass.id}
                        active={schoolClass.isActive}
                        noun="class"
                        name={`${schoolClass.name} (${schoolClass.academicYear})`}
                        invalidate={["/class", "/assignment"]}
                        deactivateHint="A class can only be deactivated when it has no active students."
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Classes"
                subtitle="Classes by academic year. Link subjects and teachers to a class under Academic setup."
                actions={<Button onClick={() => setFormTarget(null)}>Add class</Button>}
            />

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search classes..." />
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
                rowKey={(schoolClass) => schoolClass.id}
                onPage={setPage}
                emptyTitle="No classes found"
                emptyHint="Add a class to get started."
            />

            {formTarget !== undefined && (
                <ClassFormModal
                    key={formTarget?.id ?? "new"}
                    schoolClass={formTarget}
                    onClose={() => setFormTarget(undefined)}
                />
            )}
        </>
    );
}
