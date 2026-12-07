import type { ReactNode } from "react";
import { AdminDashboardPage } from "./admin/AdminDashboardPage";
import { ClassesPage } from "./admin/ClassesPage";
import { ExamsPage } from "./admin/ExamsPage";
import { MarksReviewPage } from "./admin/MarksReviewPage";
import { PromotionsPage } from "./admin/PromotionsPage";
import { ReExamsPage } from "./admin/ReExamsPage";
import { SetupPage } from "./admin/SetupPage";
import { StudentsPage } from "./admin/StudentsPage";
import { SubjectsPage } from "./admin/SubjectsPage";
import { TeachersPage } from "./admin/TeachersPage";
import { UsersPage } from "./admin/UsersPage";
import { ClassStudentsPage } from "./teacher/ClassStudentsPage";
import { EnterMarksPage } from "./teacher/EnterMarksPage";
import { MyMarksPage } from "./teacher/MyMarksPage";
import { TeacherDashboardPage } from "./teacher/TeacherDashboardPage";
import { TeacherProfilePage } from "./teacher/TeacherProfilePage";
import { TeacherReExamsPage } from "./teacher/TeacherReExamsPage";

// Maps a route (for example "/admin/classes") to its screen.
// Any route that is not listed here shows the "coming next" placeholder.
// Each new screen we build gets one line added below.
export const pages: Record<string, ReactNode> = {
    "/admin": <AdminDashboardPage />,
    "/admin/users": <UsersPage />,
    "/admin/students": <StudentsPage />,
    "/admin/teachers": <TeachersPage />,
    "/admin/classes": <ClassesPage />,
    "/admin/subjects": <SubjectsPage />,
    "/admin/setup": <SetupPage />,
    "/admin/exams": <ExamsPage />,
    "/admin/marks": <MarksReviewPage />,
    "/admin/re-exams": <ReExamsPage />,
    "/admin/promotions": <PromotionsPage />,
    "/teacher": <TeacherDashboardPage />,
    "/teacher/students": <ClassStudentsPage />,
    "/teacher/enter-marks": <EnterMarksPage />,
    "/teacher/marks": <MyMarksPage />,
    "/teacher/re-exams": <TeacherReExamsPage />,
    "/teacher/profile": <TeacherProfilePage />,
};
