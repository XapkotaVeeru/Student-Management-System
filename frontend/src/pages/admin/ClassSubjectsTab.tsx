import { useState } from "react";
import { classOptions, useAllClasses } from "../../components/classLookups";
import { DeleteButton } from "../../components/DeleteButton";
import { ListTable } from "../../components/ListTable";
import { useList } from "../../lib/hooks";
import type { ClassSubjectDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Button } from "../../ui/primitives";
import { AddClassSubjectModal } from "./AddClassSubjectModal";

export function ClassSubjectsTab() {
    const [classId, setClassId] = useState("");
    const [addOpen, setAddOpen] = useState(false);

    const classes = useAllClasses();
    const query = useList<ClassSubjectDto>("/assignment/class-subject", { classId });

    const columns: Column<ClassSubjectDto>[] = [
        { header: "Class", cell: (link) => <span className="font-medium text-slate-900">{link.schoolClassName}</span> },
        { header: "Subject", cell: (link) => link.subjectName },
        { header: "Code", cell: (link) => <span className="font-mono text-xs text-slate-600">{link.subjectCode}</span> },
        {
            header: "Actions",
            className: "text-right",
            cell: (link) => (
                <div className="flex justify-end">
                    <DeleteButton
                        path="/assignment/class-subject"
                        id={link.id}
                        noun="subject link"
                        name={`${link.subjectName} from ${link.schoolClassName}`}
                        invalidate={["/assignment"]}
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <FilterBar>
                <div className="w-64">
                    <SelectField
                        label="Class"
                        value={classId}
                        onChange={setClassId}
                        options={classOptions(classes.data?.items ?? [])}
                        placeholder="All classes"
                    />
                </div>
                <div className="ml-auto">
                    <Button onClick={() => setAddOpen(true)}>Link subject</Button>
                </div>
            </FilterBar>

            <ListTable
                query={query}
                columns={columns}
                rowKey={(link) => link.id}
                emptyTitle="No subjects linked yet"
                emptyHint="Link the subjects each class studies. A teacher can only be assigned to a subject that is linked to the class."
            />

            {addOpen && <AddClassSubjectModal initialClassId={classId} onClose={() => setAddOpen(false)} />}
        </>
    );
}
