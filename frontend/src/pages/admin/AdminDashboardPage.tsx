import { useAuth } from "../../auth/AuthContext";
import { StatCard } from "../../components/StatCard";
import { usePaged } from "../../lib/hooks";
import type { MarkDto, ReExamDto, StudentDto, TeacherDto, UserDto } from "../../lib/types";
import { PageHeader } from "../../ui/primitives";

export function AdminDashboardPage() {
    const { user } = useAuth();

    // pageSize=1: only totalCount is needed.
    const inactiveStudentUsers = usePaged<UserDto>("/user", { role: "Student", isActive: false, pageSize: 1 });
    const inactiveStudents = usePaged<StudentDto>("/student", { isActive: false, pageSize: 1 });
    const students = usePaged<StudentDto>("/student", { isActive: true, pageSize: 1 });
    const teachers = usePaged<TeacherDto>("/teacher", { isActive: true, pageSize: 1 });
    const submittedMarks = usePaged<MarkDto>("/admin/marks", { status: "Submitted", pageSize: 1 });
    const pendingReExams = usePaged<ReExamDto>("/admin/re-exams", { status: "Pending", pageSize: 1 });

    // Inactive Student users also include students who were approved and deactivated later
    // (they have a student profile). Only the others are registrations waiting for approval.
    const awaitingApproval =
        inactiveStudentUsers.data && inactiveStudents.data
            ? Math.max(0, inactiveStudentUsers.data.totalCount - inactiveStudents.data.totalCount)
            : undefined;

    const submittedCount = submittedMarks.data?.totalCount;
    const reExamCount = pendingReExams.data?.totalCount;

    return (
        <>
            <PageHeader title="Dashboard" subtitle={`Welcome back, ${user?.username ?? "admin"}.`} />

            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Needs your attention</h2>
            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    label="Registrations to approve"
                    value={awaitingApproval}
                    hint="Students who registered and wait for a class"
                    to="/admin/users"
                    isError={inactiveStudentUsers.isError || inactiveStudents.isError}
                    attention={(awaitingApproval ?? 0) > 0}
                />
                <StatCard
                    label="Marks to review"
                    value={submittedCount}
                    hint="Submitted by teachers"
                    to="/admin/marks"
                    isError={submittedMarks.isError}
                    attention={(submittedCount ?? 0) > 0}
                />
                <StatCard
                    label="Re-exam applications"
                    value={reExamCount}
                    hint="Waiting for a decision"
                    to="/admin/re-exams"
                    isError={pendingReExams.isError}
                    attention={(reExamCount ?? 0) > 0}
                />
            </div>

            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">School at a glance</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    label="Active students"
                    value={students.data?.totalCount}
                    hint="Approved and able to log in"
                    to="/admin/students"
                    isError={students.isError}
                />
                <StatCard
                    label="Active teachers"
                    value={teachers.data?.totalCount}
                    hint="Able to enter marks"
                    to="/admin/teachers"
                    isError={teachers.isError}
                />
            </div>
        </>
    );
}
