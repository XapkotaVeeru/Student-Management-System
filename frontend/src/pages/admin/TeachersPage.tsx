import { useState } from "react";
import { ActiveFilter } from "../../components/ActiveFilter";
import { displayName } from "../../components/displayName";
import { PersonName } from "../../components/PersonName";
import { TeacherEditModal } from "../../components/TeacherEditModal";
import { ToggleActiveButton } from "../../components/ToggleActiveButton";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { TeacherDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { ActiveBadge, Button, PageHeader } from "../../ui/primitives";

const PAGE_SIZE = 20;

export function TeachersPage() {
    const { search, debouncedSearch, page, setPage, setSearch, resetPage } = useSearchPaging();
    const [status, setStatus] = useState("");
    const [editTarget, setEditTarget] = useState<TeacherDto | null>(null);

    const query = usePaged<TeacherDto>("/teacher", {
        isActive: status,
        search: debouncedSearch.trim(),
        page,
        pageSize: PAGE_SIZE,
    });

    const columns: Column<TeacherDto>[] = [
        {
            header: "Teacher",
            cell: (teacher) => (
                <div>
                    <p className="font-medium text-slate-900">
                        <PersonName first={teacher.firstName} last={teacher.lastName} />
                    </p>
                    <p className="text-xs text-slate-500">{teacher.employeeNumber}</p>
                </div>
            ),
        },
        { header: "Email", cell: (teacher) => teacher.email },
        { header: "Phone", cell: (teacher) => teacher.phoneNumber || "-" },
        { header: "Status", cell: (teacher) => <ActiveBadge active={teacher.isActive} /> },
        {
            header: "Actions",
            className: "text-right",
            cell: (teacher) => (
                <div className="flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setEditTarget(teacher)}>
                        Edit
                    </Button>
                    <ToggleActiveButton
                        path="/teacher"
                        id={teacher.id}
                        active={teacher.isActive}
                        noun="teacher"
                        name={displayName(teacher.firstName, teacher.lastName, teacher.employeeNumber)}
                        invalidate={["/teacher", "/user"]}
                        deactivateHint="They will no longer be able to log in."
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Teachers"
                subtitle="Teacher profiles. Create a teacher account under Users; the teacher can then fill in their details."
            />

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search name, number or email..." />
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
                rowKey={(teacher) => teacher.id}
                onPage={setPage}
                emptyTitle="No teachers found"
                emptyHint="Add a user with the Teacher role under Users."
            />

            {editTarget && (
                <TeacherEditModal
                    key={editTarget.id}
                    teacher={editTarget}
                    mode="admin"
                    onClose={() => setEditTarget(null)}
                />
            )}
        </>
    );
}
