import { Link } from "react-router-dom";
import { ClipboardCheck, PenLine, RotateCcw } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import { SimpleListCard } from "../../components/SimpleListCard";
import { StatCard } from "../../components/StatCard";
import { useList, usePaged } from "../../lib/hooks";
import type { TeacherClassDto, TeacherMarkDto, TeacherReExamDto, TeacherSubjectDto } from "../../lib/types";
import { Greeting, SubjectGlyph } from "../../ui/primitives";

export function TeacherDashboardPage() {
    const { user } = useAuth();

    const classes = useList<TeacherClassDto>("/teacher/classes");
    const subjects = useList<TeacherSubjectDto>("/teacher/subjects");

    // pageSize=1: only totalCount is needed.
    const rejected = usePaged<TeacherMarkDto>("/teacher/marks", { status: "Rejected", pageSize: 1 });
    const drafts = usePaged<TeacherMarkDto>("/teacher/marks", { status: "Draft", pageSize: 1 });
    const reExams = usePaged<TeacherReExamDto>("/teacher/re-exams", { pageSize: 1 });

    const rejectedCount = rejected.data?.totalCount;
    const draftCount = drafts.data?.totalCount;
    const reExamCount = reExams.data?.totalCount;

    return (
        <>
            <Greeting name={user?.username ?? "teacher"} subtitle="Your marks and classes at a glance." />

            <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    icon={<ClipboardCheck />}
                    label="Rejected marks"
                    value={rejectedCount}
                    hint="Correct them and submit again"
                    to="/teacher/marks"
                    isError={rejected.isError}
                    attention={(rejectedCount ?? 0) > 0}
                />
                <StatCard
                    icon={<PenLine />}
                    label="Draft marks"
                    value={draftCount}
                    hint="Entered but not submitted yet"
                    to="/teacher/marks"
                    isError={drafts.isError}
                    attention={(draftCount ?? 0) > 0}
                />
                <StatCard
                    icon={<RotateCcw />}
                    label="Re-exams waiting for a mark"
                    value={reExamCount}
                    hint="Approved by the administrator"
                    to="/teacher/re-exams"
                    isError={reExams.isError}
                    attention={(reExamCount ?? 0) > 0}
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <SimpleListCard
                    title="My classes"
                    query={classes}
                    itemKey={(schoolClass) => schoolClass.classId}
                    emptyTitle="No classes assigned yet"
                    emptyHint="An administrator assigns teachers to classes and subjects under Academic setup."
                    renderItem={(schoolClass) => (
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="font-semibold text-slate-900">{schoolClass.className}</p>
                                <p className="text-xs text-slate-500">Academic year {schoolClass.academicYear}</p>
                            </div>
                            <Link to="/teacher/students" className="rounded-control bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-600 hover:text-white">
                                Students
                            </Link>
                        </div>
                    )}
                />
                <SimpleListCard
                    title="My subjects"
                    query={subjects}
                    itemKey={(subject) => subject.subjectId}
                    emptyTitle="No subjects assigned yet"
                    emptyHint="An administrator assigns teachers to classes and subjects under Academic setup."
                    renderItem={(subject) => (
                        <div className="flex items-center gap-3">
                            <SubjectGlyph name={subject.subjectName} />
                            <p className="flex-1 font-semibold text-slate-900">{subject.subjectName}</p>
                            <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">{subject.subjectCode}</span>
                        </div>
                    )}
                />
            </div>
        </>
    );
}