import { ClassName } from "../../components/ClassName";
import { DetailGrid } from "../../components/DetailGrid";
import { PersonName } from "../../components/PersonName";
import { formatDate } from "../../lib/format";
import { useItem } from "../../lib/hooks";
import type { StudentDto } from "../../lib/types";
import { Modal } from "../../ui/Modal";
import { ActiveBadge, Button, ErrorBlock, LoadingBlock } from "../../ui/primitives";

interface StudentDetailModalProps {
    studentId: number;
    onClose: () => void;
    onEdit: (student: StudentDto) => void;
}

export function StudentDetailModal({ studentId, onClose, onEdit }: StudentDetailModalProps) {
    const query = useItem<StudentDto>(`/student/${studentId}`);
    const student = query.data;

    return (
        <Modal
            open
            wide
            title="Student details"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Close
                    </Button>
                    <Button
                        disabled={!student}
                        onClick={() => {
                            if (student) onEdit(student);
                        }}
                    >
                        Edit
                    </Button>
                </>
            }
        >
            {query.isPending ? (
                <LoadingBlock />
            ) : query.isError ? (
                <ErrorBlock message={query.error?.message ?? "Could not load this student"} onRetry={() => void query.refetch()} />
            ) : student ? (
                <DetailGrid
                    items={[
                        {
                            label: "Name",
                            value: <PersonName first={student.firstName} last={student.lastName} />,
                        },
                        { label: "Status", value: <ActiveBadge active={student.isActive} /> },
                        { label: "Student number", value: student.studentNumber },
                        { label: "Admission number", value: student.admissionNumber || "-" },
                        { label: "Email", value: student.email },
                        { label: "Phone number", value: student.phoneNumber || "-" },
                        { label: "Date of birth", value: formatDate(student.dateOfBirth) },
                        { label: "Gender", value: student.gender ?? "-" },
                        { label: "Class", value: <ClassName id={student.schoolClassId} /> },
                        { label: "Enrolled on", value: formatDate(student.enrollmentDate) },
                        { label: "Address", value: student.address || "-" },
                    ]}
                />
            ) : null}
        </Modal>
    );
}
