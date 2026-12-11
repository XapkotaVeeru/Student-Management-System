import { useState } from "react";
import { DetailGrid } from "../../components/DetailGrid";
import type { DetailItem } from "../../components/DetailGrid";
import { StudentEditModal } from "../../components/StudentEditModal";
import { formatDate } from "../../lib/format";
import { useItem, usePaged } from "../../lib/hooks";
import type { MyPromotionDto, StudentDto } from "../../lib/types";
import { ActiveBadge, Button, Card, ErrorBlock, LoadingBlock, PageHeader } from "../../ui/primitives";

export function StudentProfilePage() {
    const query = useItem<StudentDto>("/student/me");
    const [editOpen, setEditOpen] = useState(false);
    const student = query.data;

    // Students cannot read the class list, so the class name is taken from their promotions when it is there.
    const promotions = usePaged<MyPromotionDto>("/student/promotions", { pageSize: 100 });
    const className = promotions.data?.items.find(
        (promotion) => promotion.status === "Approved" && promotion.toSchoolClassId === student?.schoolClassId,
    )?.toClassName;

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
                        {/* The ID-card header */}
                        <div className="chalkboard flex items-center gap-4 px-6 py-5 text-white">
                            <span
                                aria-hidden="true"
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-highlight font-display text-3xl text-board"
                            >
                                {student.firstName.charAt(0).toUpperCase()}
                                {student.lastName.charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                                <p className="font-display text-3xl leading-tight">
                                    {student.firstName} {student.lastName}
                                </p>
                                <p className="mt-1 text-sm text-white/70">Student number {student.studentNumber}</p>
                            </div>
                        </div>
                        <div className="px-6 pb-4 pt-2">
                            <DetailGrid items={items} />
                        </div>
                    </>
                ) : null}
            </Card>

            {editOpen && student && <StudentEditModal student={student} mode="self" onClose={() => setEditOpen(false)} />}
        </>
    );
}