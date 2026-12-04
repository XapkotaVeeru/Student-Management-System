import type { ReactNode } from "react";
import { StudentsPage } from "./admin/StudentsPage";
import { TeachersPage } from "./admin/TeachersPage";
import { UsersPage } from "./admin/UsersPage";

// Maps a route (for example "/admin/classes") to its screen.
// Any route that is not listed here shows the "coming next" placeholder.
// Each new screen we build gets one line added below.
export const pages: Record<string, ReactNode> = {
    "/admin/users": <UsersPage />,
    "/admin/students": <StudentsPage />,
    "/admin/teachers": <TeachersPage />,
};