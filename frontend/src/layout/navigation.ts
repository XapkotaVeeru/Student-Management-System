import type { Role } from "../lib/types";

export interface NavItem {
    to: string;
    label: string;
    end?: boolean; // highlight only on an exact match (used for the first item of each role)
    // Section heading shown above this item in the sidebar (items after it share the section).
    group?: string;
}

export const NAV: Record<Role, NavItem[]> = {
    Admin: [
        { to: "/admin", label: "Dashboard", end: true, group: "Overview" },
        { to: "/admin/users", label: "Users", group: "People" },
        { to: "/admin/students", label: "Students" },
        { to: "/admin/teachers", label: "Teachers" },
        { to: "/admin/classes", label: "Classes", group: "Academics" },
        { to: "/admin/subjects", label: "Subjects" },
        { to: "/admin/setup", label: "Academic setup" },
        { to: "/admin/exams", label: "Exams", group: "Assessment" },
        { to: "/admin/marks", label: "Marks review" },
        { to: "/admin/re-exams", label: "Re-exams" },
        { to: "/admin/promotions", label: "Promotions" },
        { to: "/admin/notices", label: "Notices" },
    ],
    Teacher: [
        { to: "/teacher", label: "Dashboard", end: true, group: "Overview" },
        { to: "/teacher/students", label: "Class students", group: "My classes" },
        { to: "/teacher/enter-marks", label: "Enter marks", group: "Marks" },
        { to: "/teacher/marks", label: "My marks" },
        { to: "/teacher/re-exams", label: "Re-exams" },
        { to: "/teacher/profile", label: "Profile", group: "Account" },
        { to: "/teacher/notices", label: "Notices" },
    ],
    Student: [
        { to: "/student", label: "My profile", end: true, group: "Overview" },
        { to: "/student/subjects", label: "My subjects", group: "Study" },
        { to: "/student/results", label: "Results" },
        { to: "/student/exams", label: "Exams" },
        { to: "/student/re-exams", label: "Re-exam applications", group: "Requests" },
        { to: "/student/promotions", label: "Promotions" },
        { to: "/student/notices", label: "Notices" },
    ],
};
