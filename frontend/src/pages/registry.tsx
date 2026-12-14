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
import { MySubjectsPage } from "./student/MySubjectsPage";
import { ResultsPage } from "./student/ResultsPage";
import { StudentExamsPage } from "./student/StudentExamsPage";
import { StudentProfilePage } from "./student/StudentProfilePage";
import { StudentPromotionsPage } from "./student/StudentPromotionsPage";
import { StudentReExamsPage } from "./student/StudentReExamsPage";
import { ClassStudentsPage } from "./teacher/ClassStudentsPage";
import { EnterMarksPage } from "./teacher/EnterMarksPage";
import { MyMarksPage } from "./teacher/MyMarksPage";
import { TeacherDashboardPage } from "./teacher/TeacherDashboardPage";
import { TeacherProfilePage } from "./teacher/TeacherProfilePage";
import { TeacherReExamsPage } from "./teacher/TeacherReExamsPage"
import { NoticesPage } from "./NoticesPage";



// Maps a route (for example "/admin/classes") to its screen.
// Any route that is not listed here shows the "coming next" placeholder.
// Every screen of the app is now registered.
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
    "/student": <StudentProfilePage />,
    "/student/subjects": <MySubjectsPage />,
    "/student/results": <ResultsPage />,
    "/student/exams": <StudentExamsPage />,
    "/student/re-exams": <StudentReExamsPage />,
    "/student/promotions": <StudentPromotionsPage />,
    "/admin/notices": <NoticesPage />,
    "/teacher/notices": <NoticesPage />,
    "/student/notices": <NoticesPage />,
};
