import { useState } from "react";
import { ClassName } from "../../components/ClassName";
import { classOptions, useAllClasses } from "../../components/classLookups";
import { ToggleActiveButton } from "../../components/ToggleActiveButton";
import { formatDateTime } from "../../lib/format";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { ExamDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { ActiveBadge, Badge, Button, PageHeader } from "../../ui/primitives";
import { ExamFormModal } from "./ExamFormModal";
import { PublishExamButton } from "./PublishExamButton";

const PAGE_SIZE = 20;

const PUBLISHED_OPTIONS = [
    { value: "true", label: "Published" },
    { value: "false", label: "Not published" },
];

export function ExamsPage() {
    const { search, debouncedSearch, page, setPage, setSearch, resetPage } = useSearchPaging();
    const [classId, setClassId] = useState("");
    const [published, setPublished] = useState("");
    // undefined = closed, null = creating a new exam, an exam = editing it.
    const [formTarget, setFormTarget] = useState<ExamDto | null | undefined>(undefined);

    const classes = useAllClasses();

    const query = usePaged<ExamDto>("/exam", {
        schoolClassId: classId,
        isPublished: published,
        search: debouncedSearch.trim(),
        page,
        pageSize: PAGE_SIZE,
    });

    const columns: Column<ExamDto>[] = [
        {
            header: "Exam",
            cell: (exam) => (
                <div>
                    <p className="font-medium text-slate-900">{exam.name}</p>
                    <p className="text-xs text-slate-500">{exam.examType}</p>
                </div>
            ),
        },
        { header: "Class", cell: (exam) => <ClassName id={exam.schoolClassId} /> },
        {
            header: "Dates",
            cell: (exam) => (
                <div className="whitespace-nowrap text-xs text-slate-600">
                    <p>{formatDateTime(exam.startDate)}</p>
                    <p>to {formatDateTime(exam.endDate)}</p>
                </div>
            ),
        },
        {
            header: "Status",
            cell: (exam) => (
                <div className="flex flex-wrap gap-1">
                    <ActiveBadge active={exam.isActive} />
                    {exam.isPublished ? <Badge tone="blue">Published</Badge> : <Badge>Not published</Badge>}
                </div>
            ),
        },
        {
            header: "Actions",
            className: "text-right",
            cell: (exam) => (
                <div className="flex flex-wrap justify-end gap-2">
                    <Button
                        size="sm"
                        variant="secondary"
                        disabled={exam.isPublished}
                        title={exam.isPublished ? "A published exam cannot be edited" : undefined}
                        onClick={() => setFormTarget(exam)}
                    >
                        Edit
                    </Button>
                    <PublishExamButton exam={exam} />
                    <ToggleActiveButton
                        path="/exam"
                        id={exam.id}
                        active={exam.isActive}
                        noun="exam"
                        name={exam.name}
                        invalidate={["/exam"]}
                        deactivateHint="Teachers can no longer enter marks for it."
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Exams"
                subtitle="Create exams for a class. Once every mark is approved, publish the results."
                actions={<Button onClick={() => setFormTarget(null)}>Add exam</Button>}
            />

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search exams..." />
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
                <div className="w-44">
                    <SelectField
                        label="Results"
                        value={published}
                        onChange={(value) => {
                            setPublished(value);
                            resetPage();
                        }}
                        options={PUBLISHED_OPTIONS}
                        placeholder="All"
                    />
                </div>
            </FilterBar>

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(exam) => exam.id}
                onPage={setPage}
                emptyTitle="No exams found"
                emptyHint="Add an exam to get started."
            />

            {formTarget !== undefined && (
                <ExamFormModal
                    key={formTarget?.id ?? "new"}
                    exam={formTarget}
                    onClose={() => setFormTarget(undefined)}
                />
            )}
        </>
    );
}
