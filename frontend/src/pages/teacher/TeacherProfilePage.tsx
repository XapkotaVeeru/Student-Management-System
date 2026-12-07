import { useState } from "react";
import { DetailGrid } from "../../components/DetailGrid";
import { PersonName } from "../../components/PersonName";
import { TeacherEditModal } from "../../components/TeacherEditModal";
import { useItem } from "../../lib/hooks";
import type { TeacherDto } from "../../lib/types";
import { ActiveBadge, Button, Card, ErrorBlock, LoadingBlock, PageHeader } from "../../ui/primitives";

export function TeacherProfilePage() {
    const query = useItem<TeacherDto>("/teacher/me");
    const [editOpen, setEditOpen] = useState(false);
    const teacher = query.data;

    return (
        <>
            <PageHeader
                title="My profile"
                subtitle="Your details as the school knows them."
                actions={
                    <Button disabled={!teacher} onClick={() => setEditOpen(true)}>
                        Edit profile
                    </Button>
                }
            />

            <Card className="max-w-3xl">
                {query.isPending ? (
                    <LoadingBlock />
                ) : query.isError ? (
                    <ErrorBlock message={query.error?.message ?? "Could not load your profile"} onRetry={() => void query.refetch()} />
                ) : teacher ? (
                    <div className="p-5">
                        <DetailGrid
                            items={[
                                { label: "Name", value: <PersonName first={teacher.firstName} last={teacher.lastName} /> },
                                { label: "Status", value: <ActiveBadge active={teacher.isActive} /> },
                                { label: "Employee number", value: teacher.employeeNumber },
                                { label: "Email", value: teacher.email },
                                { label: "Phone number", value: teacher.phoneNumber || "-" },
                            ]}
                        />
                    </div>
                ) : null}
            </Card>

            {editOpen && teacher && <TeacherEditModal teacher={teacher} mode="self" onClose={() => setEditOpen(false)} />}
        </>
    );
}
