import { useState } from "react";
import { classOptions, useAllClasses } from "../../components/classLookups";
import { DeleteButton } from "../../components/DeleteButton";
import { ListTable } from "../../components/ListTable";
import { teacherOptions, useAllTeachers } from "../../components/teacherLookups";
import { useList } from "../../lib/hooks";
import type { TeacherAssignmentDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { Button } from "../../ui/primitives";
import { AddTeacherAssignmentModal } from "./AddTeacherAssignmentModal";

export function TeacherAssignmentsTab() {
    const [teacherId, setTeacherId] = useState("");
    const [classId, setClassId] = useState("");
    const [addOpen, setAddOpen] = useState(false);

    const teachers = useAllTeachers();
    const classes = useAllClasses();
    const query = useList<TeacherAssignmentDto>("/assignment/teacher", { teacherId, classId });

    const columns: Column<TeacherAssignmentDto>[] = [
        {
            header: "Teacher",
            cell: (assignment) => (
                <div>
                    <p className="font-medium text-slate-900">{assignment.teacherName.trim() || "Name not set"}</p>
                    <p className="text-xs text-slate-500">{assignment.employeeNumber}</p>
                </div>
            ),
        },
        { header: "Class", cell: (assignment) => assignment.schoolClassName },
        { header: "Subject", cell: (assignment) => assignment.subjectName },
        {
            header: "Actions",
            className: "text-right",
            cell: (assignment) => (
                <div className="flex justify-end">
                    <DeleteButton
                        path="/assignment/teacher"
                        id={assignment.id}
                        noun="teacher assignment"
                        name={`${assignment.subjectName} in ${assignment.schoolClassName} from ${assignment.teacherName.trim() || assignment.employeeNumber}`}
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
                        label="Teacher"
                        value={teacherId}
                        onChange={setTeacherId}
                        options={teacherOptions(teachers.data?.items ?? [])}
                        placeholder="All teachers"
                    />
                </div>
                <div className="w-56">
                    <SelectField
                        label="Class"
                        value={classId}
                        onChange={setClassId}
                        options={classOptions(classes.data?.items ?? [])}
                        placeholder="All classes"
                    />
                </div>
                <div className="ml-auto">
                    <Button onClick={() => setAddOpen(true)}>Assign teacher</Button>
                </div>
            </FilterBar>

            <ListTable
                query={query}
                columns={columns}
                rowKey={(assignment) => assignment.id}
                emptyTitle="No teacher assignments"
                emptyHint="Assign a teacher to a subject of a class so they can enter marks for it."
            />

            {addOpen && (
                <AddTeacherAssignmentModal
                    initialTeacherId={teacherId}
                    initialClassId={classId}
                    onClose={() => setAddOpen(false)}
                />
            )}
        </>
    );
}
