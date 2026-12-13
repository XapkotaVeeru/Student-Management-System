import { usePaged } from "../lib/hooks";
import type { MarkDto, ReExamDto, Role, TeacherMarkDto, TeacherReExamDto, UserDto } from "../lib/types";

export interface AttentionItem {
    label: string;
    count: number;
    to: string;
}

// The things waiting for the current user, for the bell in the top bar.
// The queries use the same keys as the dashboards, so the answers are shared from the cache.
export function useAttention(role: Role | undefined): { items: AttentionItem[]; total: number } {
    const isAdmin = role === "Admin";
    const isTeacher = role === "Teacher";

    const registrations = usePaged<UserDto>(
        "/user",
        { role: "Student", isActive: false, pendingApproval: true, pageSize: 1 },
        isAdmin,
    );
    const marks = usePaged<MarkDto>("/admin/marks", { status: "Submitted", pageSize: 1 }, isAdmin);
    const reExams = usePaged<ReExamDto>("/admin/re-exams", { status: "Pending", pageSize: 1 }, isAdmin);

    const rejected = usePaged<TeacherMarkDto>("/teacher/marks", { status: "Rejected", pageSize: 1 }, isTeacher);
    const drafts = usePaged<TeacherMarkDto>("/teacher/marks", { status: "Draft", pageSize: 1 }, isTeacher);
    const teacherReExams = usePaged<TeacherReExamDto>("/teacher/re-exams", { pageSize: 1 }, isTeacher);

    let items: AttentionItem[] = [];

    if (isAdmin) {
        items = [
            { label: "Registrations to approve", count: registrations.data?.totalCount ?? 0, to: "/admin/users?filter=pending" },
            { label: "Marks to review", count: marks.data?.totalCount ?? 0, to: "/admin/marks" },
            { label: "Re-exam applications", count: reExams.data?.totalCount ?? 0, to: "/admin/re-exams" },
        ];
    } else if (isTeacher) {
        items = [
            { label: "Rejected marks to correct", count: rejected.data?.totalCount ?? 0, to: "/teacher/marks" },
            { label: "Draft marks to submit", count: drafts.data?.totalCount ?? 0, to: "/teacher/marks" },
            { label: "Re-exams waiting for a mark", count: teacherReExams.data?.totalCount ?? 0, to: "/teacher/re-exams" },
        ];
    }

    const open = items.filter((item) => item.count > 0);
    return { items: open, total: open.reduce((sum, item) => sum + item.count, 0) };
}
