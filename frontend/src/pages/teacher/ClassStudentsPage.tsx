import { useState } from "react";
import { PersonName } from "../../components/PersonName";
import { useList, usePaged, useSearchPaging } from "../../lib/hooks";
import type { ClassStudentDto, TeacherClassDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Card, EmptyState, ErrorBlock, LoadingBlock, PageHeader } from "../../ui/primitives";

const PAGE_SIZE = 20;

export function ClassStudentsPage() {
    const classes = useList<TeacherClassDto>("/teacher/classes");
    const { search, debouncedSearch, page, setPage, setSearch, resetPage } = useSearchPaging();
    const [chosen, setChosen] = useState("");

    // Until a class is picked, the first class is shown.
    const classId = chosen || String(classes.data?.[0]?.classId ?? "");

    const query = usePaged<ClassStudentDto>(
        `/teacher/classes/${classId}/students`,
        { search: debouncedSearch.trim(), page, pageSize: PAGE_SIZE },
        classId !== "",
    );

    const columns: Column<ClassStudentDto>[] = [
        { header: "Number", cell: (student) => <span className="font-mono text-xs text-slate-600">{student.studentNumber}</span> },
        {
            header: "Student",
            cell: (student) => (
                <span className="font-medium text-slate-900">
                    <PersonName first={student.firstName} last={student.lastName} />
                </span>
            ),
        },
        { header: "Email", cell: (student) => student.email },
    ];

    return (
        <>
            <PageHeader title="Class students" subtitle="The students of the classes you teach." />

            {classes.isLoading ? (
                <Card>
                    <LoadingBlock />
                </Card>
            ) : classes.isError ? (
                <Card>
                    <ErrorBlock message={classes.error?.message ?? "Could not load your classes"} onRetry={() => void classes.refetch()} />
                </Card>
            ) : (classes.data ?? []).length === 0 ? (
                <Card>
                    <EmptyState
                        title="No classes assigned yet"
                        hint="An administrator assigns teachers to classes and subjects under Academic setup."
                    />
                </Card>
            ) : (
                <>
                    <FilterBar>
                        <div className="w-64">
                            <SelectField
                                label="Class"
                                value={classId}
                                onChange={(value) => {
                                    setChosen(value);
                                    resetPage();
                                }}
                                options={(classes.data ?? []).map((schoolClass) => ({
                                    value: String(schoolClass.classId),
                                    label: `${schoolClass.className} (${schoolClass.academicYear})`,
                                }))}
                            />
                        </div>
                        <SearchBox value={search} onChange={setSearch} placeholder="Search name, number or email..." />
                    </FilterBar>

                    <PagedTable
                        query={query}
                        columns={columns}
                        rowKey={(student) => student.id}
                        onPage={setPage}
                        emptyTitle="No students found"
                        emptyHint="This class has no active students, or none match your search."
                    />
                </>
            )}
        </>
    );
}
