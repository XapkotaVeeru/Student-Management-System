import { Link } from "react-router-dom";
import {
    ClipboardCheck,
    ClipboardList,
    GraduationCap,
    Presentation,
    RotateCcw,
    Settings2,
    TrendingUp,
    UserPlus,
    Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "../../auth/AuthContext";
import { StatCard } from "../../components/StatCard";
import { UserIdentity } from "../../components/UserIdentity";
import { usePaged } from "../../lib/hooks";
import type { MarkDto, ReExamDto, StudentDto, TeacherDto, UserDto } from "../../lib/types";
import { Button, Card, EmptyState, Greeting, Skeleton } from "../../ui/primitives";

const QUICK_ACTIONS: Array<{ to: string; label: string; hint: string; icon: ReactNode }> = [
    { to: "/admin/users", label: "Add a user", hint: "Create an account", icon: <UserPlus /> },
    { to: "/admin/marks", label: "Review marks", hint: "Approve or reject", icon: <ClipboardCheck /> },
    { to: "/admin/exams", label: "Manage exams", hint: "Create and publish", icon: <ClipboardList /> },
    { to: "/admin/promotions", label: "Promote students", hint: "Move to the next class", icon: <TrendingUp /> },
    { to: "/admin/setup", label: "Academic setup", hint: "Teachers, classes, subjects", icon: <Settings2 /> },
];

export function AdminDashboardPage() {
    const { user } = useAuth();

    // The server decides which student registrations are waiting for approval.
    const registrations = usePaged<UserDto>("/user", {
        role: "Student",
        isActive: false,
        pendingApproval: true,
        pageSize: 5,
    });
    const students = usePaged<StudentDto>("/student", { isActive: true, pageSize: 1 });
    const teachers = usePaged<TeacherDto>("/teacher", { isActive: true, pageSize: 1 });
    // pageSize=1: only totalCount is needed.
    const submittedMarks = usePaged<MarkDto>("/admin/marks", { status: "Submitted", pageSize: 1 });
    const pendingReExams = usePaged<ReExamDto>("/admin/re-exams", { status: "Pending", pageSize: 1 });

    const awaitingApproval = registrations.data?.totalCount;
    const submittedCount = submittedMarks.data?.totalCount;
    const reExamCount = pendingReExams.data?.totalCount;

    return (
        <>
            <Greeting name={user?.username ?? "admin"} subtitle="Here is what is waiting for you today." />

            <h2 className="mb-4 text-xl text-slate-900">Needs your attention</h2>
            <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    icon={<Users />}
                    label="Registrations to approve"
                    value={awaitingApproval}
                    hint="Students who registered and wait for a class"
                    to="/admin/users?filter=pending"
                    isError={registrations.isError}
                    attention={(awaitingApproval ?? 0) > 0}
                />
                <StatCard
                    icon={<ClipboardCheck />}
                    label="Marks to review"
                    value={submittedCount}
                    hint="Submitted by teachers"
                    to="/admin/marks"
                    isError={submittedMarks.isError}
                    attention={(submittedCount ?? 0) > 0}
                />
                <StatCard
                    icon={<RotateCcw />}
                    label="Re-exam applications"
                    value={reExamCount}
                    hint="Waiting for a decision"
                    to="/admin/re-exams"
                    isError={pendingReExams.isError}
                    attention={(reExamCount ?? 0) > 0}
                />
            </div>

            <div className="mb-10 grid gap-6 lg:grid-cols-5">
                <Card className="overflow-hidden lg:col-span-3">
                    <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-4">
                        <h2 className="text-lg text-slate-900">New registrations</h2>
                        <Link to="/admin/users?filter=pending" className="text-sm font-semibold text-link hover:underline">
                            See all
                        </Link>
                    </div>
                    {registrations.isLoading ? (
                        <ul className="divide-y divide-slate-100 px-6">
                            {[0, 1, 2].map((row) => (
                                <li key={row} className="flex items-center gap-3 py-4">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-3.5 w-40" />
                                        <Skeleton className="h-3 w-24" />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (registrations.data?.items.length ?? 0) === 0 ? (
                        <EmptyState title="No registrations waiting" hint="New student sign-ups show up here." />
                    ) : (
                        <ul className="divide-y divide-slate-100 px-3 py-1">
                            {registrations.data?.items.map((registration) => (
                                <li key={registration.id}>
                                    <Link
                                        to="/admin/users?filter=pending"
                                        className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-slate-50"
                                    >
                                        <UserIdentity user={registration} size={40} className="flex-1" />
                                        <span className="hidden truncate text-sm text-slate-500 sm:block">{registration.email}</span>
                                        <Button size="sm" variant="soft" tabIndex={-1} className="pointer-events-none group-hover:bg-indigo-600 group-hover:text-white">
                                            Review
                                        </Button>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card className="overflow-hidden lg:col-span-2">
                    <h2 className="border-b border-slate-200/70 px-6 py-4 text-lg text-slate-900">Quick actions</h2>
                    <ul className="p-2">
                        {QUICK_ACTIONS.map((action) => (
                            <li key={action.to}>
                                <Link
                                    to={action.to}
                                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-50"
                                >
                                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:text-indigo-700 [&>svg]:h-[18px] [&>svg]:w-[18px]">
                                        {action.icon}
                                    </span>
                                    <span className="leading-tight">
                                        <span className="block text-sm font-semibold text-slate-900">{action.label}</span>
                                        <span className="block text-xs text-slate-500">{action.hint}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            <h2 className="mb-4 text-xl text-slate-900">School at a glance</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    icon={<GraduationCap />}
                    label="Active students"
                    value={students.data?.totalCount}
                    hint="Approved and able to log in"
                    to="/admin/students"
                    isError={students.isError}
                />
                <StatCard
                    icon={<Presentation />}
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
