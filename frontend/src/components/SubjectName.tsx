import { useAllSubjects } from "./subjectLookups";

// Shows the name of a subject from its id (admin screens only: /subject is an admin endpoint).
export function SubjectName({ id }: { id: number }) {
    const subjects = useAllSubjects();
    const found = subjects.data?.items.find((subject) => subject.id === id);

    if (found) return <>{found.name}</>;
    return <span className="text-slate-400">Subject #{id}</span>;
}
