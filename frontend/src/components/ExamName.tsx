import { useAllExams } from "./examLookups";

// Shows the name of an exam from its id (uses the cached exam list).
export function ExamName({ id }: { id: number }) {
    const exams = useAllExams();
    const found = exams.data?.items.find((exam) => exam.id === id);

    if (found) return <>{found.name}</>;
    return <span className="text-slate-400">Exam #{id}</span>;
}
