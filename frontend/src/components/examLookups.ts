import { usePaged } from "../lib/hooks";
import type { ExamDto } from "../lib/types";
import type { SelectOption } from "../ui/forms";
import { formatDate } from "../lib/format";

// Every exam the person may see, cached once and shared (up to 100 exams).
export function useAllExams(enabled = true) {
    return usePaged<ExamDto>("/exam", { pageSize: 100 }, enabled);
}

export function examLabel(exam: ExamDto): string {
    return `${exam.name} (${formatDate(exam.startDate)})`;
}

export function examOptions(exams: ExamDto[]): SelectOption[] {
    return exams.map((exam) => ({ value: String(exam.id), label: examLabel(exam) }));
}
