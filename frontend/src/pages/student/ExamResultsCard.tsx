import { MarkScore } from "../../components/MarkScore";
import { PASS_PERCENT, percent } from "../../lib/format";
import type { MyReExamDto, StudentResultDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { DataTable } from "../../ui/DataTable";
import { Badge, Button, Card, statusTone } from "../../ui/primitives";

interface ExamResultsCardProps {
    examName: string;
    results: StudentResultDto[];
    // The student's re-exam applications, keyed by "examId-subjectId".
    applications: Map<string, MyReExamDto>;
    onApply: (result: StudentResultDto) => void;
}

export function ExamResultsCard({ examName, results, applications, onApply }: ExamResultsCardProps) {
    const passedCount = results.filter((result) => percent(result.marksObtained, result.maxMarks) >= PASS_PERCENT).length;

    const columns: Column<StudentResultDto>[] = [
        { header: "Subject", cell: (result) => <span className="font-medium text-slate-900">{result.subjectName}</span> },
        { header: "Marks", cell: (result) => <MarkScore obtained={result.marksObtained} max={result.maxMarks} /> },
        {
            header: "Result",
            cell: (result) =>
                percent(result.marksObtained, result.maxMarks) >= PASS_PERCENT ? (
                    <Badge tone="green">Passed</Badge>
                ) : (
                    <Badge tone="red">Failed</Badge>
                ),
        },
        {
            header: "Type",
            cell: (result) =>
                result.isReExam ? <Badge tone="indigo">Re-exam</Badge> : <span className="text-slate-500">Regular</span>,
        },
        {
            header: "Re-exam",
            className: "text-right",
            cell: (result) => {
                const failed = percent(result.marksObtained, result.maxMarks) < PASS_PERCENT;
                // A re-exam result cannot be re-applied for, and a failed regular result may already have an application.
                if (!failed || result.isReExam) return <span className="text-slate-400">-</span>;

                const application = applications.get(`${result.examId}-${result.subjectId}`);
                if (application) {
                    return (
                        <div className="flex justify-end">
                            <Badge tone={statusTone(application.status)}>Application {application.status}</Badge>
                        </div>
                    );
                }

                return (
                    <div className="flex justify-end">
                        <Button size="sm" onClick={() => onApply(result)}>
                            Apply for re-exam
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <Card className="mb-6 overflow-hidden">
            <div className="flex items-baseline justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <h2 className="text-xl text-slate-900">{examName}</h2>
                <p className="text-sm text-slate-500">
                    Passed {passedCount} of {results.length}
                </p>
            </div>
            <DataTable
                columns={columns}
                rows={results}
                rowKey={(result) => `${result.subjectId}-${result.isReExam}`}
            />
        </Card>
    );
}