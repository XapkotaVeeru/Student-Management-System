import { useItem } from "../lib/hooks";
import type { StudentDto } from "../lib/types";
import { displayName } from "./displayName";

// Shows a student's name from their id. One small request per student, cached by TanStack Query.
export function StudentName({ id, withNumber = false }: { id: number; withNumber?: boolean }) {
    const query = useItem<StudentDto>(`/student/${id}`);
    const student = query.data;

    if (!student) {
        return <span className="text-slate-400">{query.isError ? `Student #${id}` : "..."}</span>;
    }

    const name = displayName(student.firstName, student.lastName, student.studentNumber);

    if (!withNumber) return <>{name}</>;

    return (
        <div>
            <p className="font-medium text-slate-900">{name}</p>
            <p className="text-xs text-slate-500">{student.studentNumber}</p>
        </div>
    );
}
