import { useState } from "react";
import { Copy } from "lucide-react";
import { DetailGrid } from "../../components/DetailGrid";
import type { DetailItem } from "../../components/DetailGrid";
import { StudentEditModal } from "../../components/StudentEditModal";
import { formatDate } from "../../lib/format";
import { useItem, usePaged } from "../../lib/hooks";
import type { MyPromotionDto, StudentDto } from "../../lib/types";
import { ActiveBadge, Button, Card, ErrorBlock, LoadingBlock, PageHeader } from "../../ui/primitives";
import { useToast } from "../../ui/Toast";

export function StudentProfilePage() {
    const query = useItem<StudentDto>("/student/me");
    const [editOpen, setEditOpen] = useState(false);
    const toast = useToast();
    const student = query.data;

    // Students cannot read the class list, so the class name is taken from their promotions when it is there.
    const promotions = usePaged<MyPromotionDto>("/student/promotions", { pageSize: 100 });
    const className = promotions.data?.items.find(
        (promotion) => promotion.status === "Approved" && promotion.toSchoolClassId === student?.schoolClassId,
    )?.toClassName;

    async function copyNumber() {
        if (!student) return;
        try {
            await navigator.clipboard.writeText(student.studentNumber);
            toast.success("Student number copied");
        } catch {
            toast.error("Could not copy the student number");
        }
    }

    const items: DetailItem[] = student
        ? [
            { label: "Status", value: <ActiveBadge active={student.isActive} /> },
            { label: "Admission number", value: student.admissionNumber || "-" },
            { label: "Email", value: student.email },
            { label: "Phone number", value: student.phoneNumber || "-" },
            { label: "Date of birth", value: formatDate(student.dateOfBirth) },
            { label: "Gender", value: student.gender ?? "-" },
            ...(className ? [{ label: "Class", value: className }] : []),
            { label: "Enrolled on", value: formatDate(student.enrollmentDate) },
            { label: "Address", value: student.address || "-" },
        ]
        : [];

    return (
        <>
            <PageHeader
                title="My profile"
                subtitle="Your details as the school knows them. You can update your contact details."
                actions={
                    <Button disabled={!student} onClick={() => setEditOpen(true)}>
                        Edit profile
                    </Button>
                }
            />

            <Card className="max-w-3xl overflow-hidden">
                {query.isPending ? (
                    <LoadingBlock />
                ) : query.isError ? (
                    <ErrorBlock message={query.error?.message ?? "Could not load your profile"} onRetry={() => void query.refetch()} />
                ) : student ? (
                    <>
                        {/* The student card */}
                        <div className="relative overflow-hidden bg-ink px-7 py-7 text-white">
                            <span aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sun" />
                            <span aria-hidden="true" className="absolute -bottom-12 right-24 h-28 w-28 rounded-tl-[3.5rem] bg-indigo-500" />
                            <span aria-hidden="true" className="shape-triangle absolute bottom-5 right-6 h-12 w-12 bg-tomato" />

                            <div className="relative flex items-center gap-5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white font-display text-3xl font-bold text-ink"
                                >
                                    {student.firstName.charAt(0).toUpperCase()}
                                    {student.lastName.charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                    <p className="font-display text-4xl font-bold leading-tight">
                                        {student.firstName} {student.lastName}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => void copyNumber()}
                                        title="Copy student number"
                                        className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-white/85 transition-colors hover:bg-white hover:text-ink"
                                    >
                                        Student number {student.studentNumber}
                                        <Copy className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="p-5">
                            <DetailGrid items={items} />
                        </div>
                    </>
                ) : null}
            </Card>

            {editOpen && student && <StudentEditModal student={student} mode="self" onClose={() => setEditOpen(false)} />}
        </>
    );
}