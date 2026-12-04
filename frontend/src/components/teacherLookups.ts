import { usePaged } from "../lib/hooks";
import type { TeacherDto } from "../lib/types";
import type { SelectOption } from "../ui/forms";
import { displayName } from "./displayName";

// Active teachers for dropdowns (admin only).
export function useActiveTeachers(enabled = true) {
    return usePaged<TeacherDto>("/teacher", { isActive: true, pageSize: 100 }, enabled);
}

// Every teacher (active or not), for filters and for showing names.
export function useAllTeachers(enabled = true) {
    return usePaged<TeacherDto>("/teacher", { pageSize: 100 }, enabled);
}

export function teacherLabel(teacher: TeacherDto): string {
    return `${displayName(teacher.firstName, teacher.lastName, "Name not set")} (${teacher.employeeNumber})`;
}

export function teacherOptions(teachers: TeacherDto[]): SelectOption[] {
    return teachers.map((teacher) => ({ value: String(teacher.id), label: teacherLabel(teacher) }));
}
