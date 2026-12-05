import { usePaged } from "../lib/hooks";
import type { SubjectDto } from "../lib/types";
import type { SelectOption } from "../ui/forms";

// Active subjects for dropdowns (admin only: /subject is an admin endpoint).
export function useActiveSubjects(enabled = true) {
    return usePaged<SubjectDto>("/subject", { isActive: true, pageSize: 100 }, enabled);
}

// Every subject (active or not), to show names for ids (admin only).
export function useAllSubjects(enabled = true) {
    return usePaged<SubjectDto>("/subject", { pageSize: 100 }, enabled);
}

export function subjectLabel(subject: SubjectDto): string {
    return `${subject.name} (${subject.subjectCode})`;
}

export function subjectOptions(subjects: SubjectDto[]): SelectOption[] {
    return subjects.map((subject) => ({ value: String(subject.id), label: subjectLabel(subject) }));
}
