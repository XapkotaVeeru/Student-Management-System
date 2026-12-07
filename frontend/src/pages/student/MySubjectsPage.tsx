import { ListTable } from "../../components/ListTable";
import { useList } from "../../lib/hooks";
import type { SubjectDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { PageHeader } from "../../ui/primitives";

export function MySubjectsPage() {
    // This endpoint returns a plain list (no pages).
    const query = useList<SubjectDto>("/student/subjects");

    const columns: Column<SubjectDto>[] = [
        { header: "Code", cell: (subject) => <span className="font-mono text-xs text-slate-600">{subject.subjectCode}</span> },
        { header: "Subject", cell: (subject) => <span className="font-medium text-slate-900">{subject.name}</span> },
        {
            header: "Description",
            cell: (subject) =>
                subject.description ? (
                    <span className="line-clamp-2 max-w-lg text-slate-600">{subject.description}</span>
                ) : (
                    <span className="text-slate-400">-</span>
                ),
        },
    ];

    return (
        <>
            <PageHeader title="My subjects" subtitle="The subjects of your class." />

            <ListTable
                query={query}
                columns={columns}
                rowKey={(subject) => subject.id}
                emptyTitle="No subjects yet"
                emptyHint="Subjects appear here once your class has subjects linked to it."
            />
        </>
    );
}
