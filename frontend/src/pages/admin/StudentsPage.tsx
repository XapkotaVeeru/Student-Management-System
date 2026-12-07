import { useState } from "react";
import { ActiveFilter } from "../../components/ActiveFilter";
import { ClassName } from "../../components/ClassName";
import { classOptions, useAllClasses } from "../../components/classLookups";
import { displayName } from "../../components/displayName";
import { PersonName } from "../../components/PersonName";
import { StudentEditModal } from "../../components/StudentEditModal";
import { ToggleActiveButton } from "../../components/ToggleActiveButton";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { StudentDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { ActiveBadge, Button, PageHeader } from "../../ui/primitives";
import { StudentDetailModal } from "./StudentDetailModal";

const PAGE_SIZE = 20;

export function StudentsPage() {
    const { search, debouncedSearch, page, setPage, setSearch, resetPage } = useSearchPaging();
    const [classId, setClassId] = useState("");
    const [status, setStatus] = useState("");
    const [viewId, setViewId] = useState<number | null>(null);
    const [editTarget, setEditTarget] = useState<StudentDto | null>(null);

    const classes = useAllClasses();

    const query = usePaged<StudentDto>("/student", {
        schoolClassId: classId,
        isActive: status,
        search: debouncedSearch.trim(),
        page,
        pageSize: PAGE_SIZE,
    });

    const columns: Column<StudentDto>[] = [
        {
            header: "Student",
            cell: (student) => (
                <div>
                    <p className="font-medium text-slate-900">
                        <PersonName first={student.firstName} last={student.lastName} />
                    </p>
                    <p className="text-xs text-slate-500">{student.studentNumber}</p>
                </div>
            ),
        },
        { header: "Email", cell: (student) => student.email },
        { header: "Class", cell: (student) => <ClassName id={student.schoolClassId} /> },
        { header: "Phone", cell: (student) => student.phoneNumber || "-" },
        { header: "Status", cell: (student) => <ActiveBadge active={student.isActive} /> },
        {
            header: "Actions",
            className: "text-right",
            cell: (student) => (
                <div className="flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setViewId(student.id)}>
                        View
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setEditTarget(student)}>
                        Edit
                    </Button>
                    <ToggleActiveButton
                        path="/student"
                        id={student.id}
                        active={student.isActive}
                        noun="student"
                        name={displayName(student.firstName, student.lastName, student.studentNumber)}
                        invalidate={["/student", "/user"]}
                        deactivateHint="They will no longer be able to log in."
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Students"
                subtitle="Approved students and their classes. New students register themselves, or you can add them under Users."
            />

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search name, number or email..." />
                <div className="w-52">
                    <SelectField
                        label="Class"
                        value={classId}
                        onChange={(value) => {
                            setClassId(value);
                            resetPage();
                        }}
                        options={classOptions(classes.data?.items ?? [])}
                        placeholder="All classes"
                    />
                </div>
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
                rowKey={(student) => student.id}
                onPage={setPage}
                emptyTitle="No students found"
                emptyHint="Try a different search or filter, or approve a registration under Users."
            />

            {viewId !== null && (
                <StudentDetailModal
                    studentId={viewId}
                    onClose={() => setViewId(null)}
                    onEdit={(student) => {
                        setViewId(null);
                        setEditTarget(student);
                    }}
                />
            )}
            {editTarget && (
                <StudentEditModal
                    key={editTarget.id}
                    student={editTarget}
                    mode="admin"
                    onClose={() => setEditTarget(null)}
                />
            )}
        </>
    );
}
