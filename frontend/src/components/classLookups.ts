import { usePaged } from "../lib/hooks";
import type { ClassDto } from "../lib/types";
import type { SelectOption } from "../ui/forms";

// The class list is small, so one request for up to 100 classes is cached and shared
// by every admin screen that needs class names or a class dropdown.
// (/class is an admin-only endpoint, so do not use these on teacher or student screens.)

export function useAllClasses(enabled = true) {
    return usePaged<ClassDto>("/class", { pageSize: 100 }, enabled);
}

export function useActiveClasses(enabled = true) {
    return usePaged<ClassDto>("/class", { isActive: true, pageSize: 100 }, enabled);
}

export function classLabel(schoolClass: ClassDto): string {
    return `${schoolClass.name} (${schoolClass.academicYear})`;
}

export function classOptions(classes: ClassDto[]): SelectOption[] {
    return classes.map((schoolClass) => ({ value: String(schoolClass.id), label: classLabel(schoolClass) }));
}

// Active classes, plus the class a record already has (even when that class is now inactive).
export function classChoices(active: ClassDto[], all: ClassDto[], currentId: number | null): SelectOption[] {
    const options = classOptions(active);
    if (currentId === null || active.some((schoolClass) => schoolClass.id === currentId)) return options;

    const current = all.find((schoolClass) => schoolClass.id === currentId);
    const label = current ? `${classLabel(current)} - inactive` : `Class #${currentId}`;
    return [{ value: String(currentId), label }, ...options];
}
