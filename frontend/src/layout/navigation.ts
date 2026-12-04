import type { Role } from "../lib/types";

export interface NavItem {
    to: string;
    label: string;
    end?: boolean; // highlight only on an exact match (used for the first item of each role)
}

export const NAV: Record<Role, NavItem[]> = {
    Admin: [
        { to: "/admin", label: "Dashboard", end: true },
        { to: "/admin/users", label: "Users" },
        { to: "/admin/students", label: "Students" },
        { to: "/admin/teachers", label: "Teachers" },
        { to: "/admin/classes", label: "Classes" },
        { to: "/admin/subjects", label: "Subjects" },
        { to: "/admin/setup", label: "Academic setup" },
        { to: "/admin/exams", label: "Exams" },
        { to: "/admin/marks", label: "Marks review" },
        { to: "/admin/re-exams", label: "Re-exams" },
        { to: "/admin/promotions", label: "Promotions" },
    ],
    Teacher: [
        { to: "/teacher", label: "Dashboard", end: true },
        { to: "/teacher/students", label: "Class students" },
        { to: "/teacher/enter-marks", label: "Enter marks" },
        { to: "/teacher/marks", label: "My marks" },
        { to: "/teacher/re-exams", label: "Re-exams" },
        { to: "/teacher/profile", label: "Profile" },
    ],
    Student: [
        { to: "/student", label: "My profile", end: true },
        { to: "/student/subjects", label: "My subjects" },
        { to: "/student/results", label: "Results" },
        { to: "/student/exams", label: "Exams" },
        { to: "/student/re-exams", label: "Re-exam applications" },
        { to: "/student/promotions", label: "Promotions" },
    ],
};