import { useState } from "react";
import { useList, usePaged } from "../../lib/hooks";
import type { MyReExamDto, StudentResultDto } from "../../lib/types";
import { Card, EmptyState, ErrorBlock, LoadingBlock, PageHeader } from "../../ui/primitives";
import { ApplyReExamModal } from "./ApplyReExamModal";
import { ExamResultsCard } from "./ExamResultsCard";

export function ResultsPage() {
    // This endpoint returns a plain list (no pages).
    const results = useList<StudentResultDto>("/student/results");
    const applications = usePaged<MyReExamDto>("/student/re-exams", { pageSize: 100 });
    const [applyTarget, setApplyTarget] = useState<StudentResultDto | null>(null);

    // Group the results by exam, in the order the server returned them.
    const groups = new Map<number, StudentResultDto[]>();
    for (const result of results.data ?? []) {
        const group = groups.get(result.examId);
        if (group) group.push(result);
        else groups.set(result.examId, [result]);
    }

    const applicationsByResult = new Map<string, MyReExamDto>();
    for (const application of applications.data?.items ?? []) {
        applicationsByResult.set(`${application.examId}-${application.subjectId}`, application);
    }

    return (
        <>
            <PageHeader
                title="Results"
                subtitle="Your published results. Results below 40% are shown in red, and you can apply for a re-exam."
            />

            {results.isLoading ? (
                <Card>
                    <LoadingBlock />
                </Card>
            ) : results.isError ? (
                <Card>
                    <ErrorBlock message={results.error?.message ?? "Could not load your results"} onRetry={() => void results.refetch()} />
                </Card>
            ) : groups.size === 0 ? (
                <Card>
                    <EmptyState
                        title="No results yet"
                        hint="Your results appear here once the school publishes them."
                    />
                </Card>
            ) : (
                Array.from(groups.entries()).map(([examId, rows]) => (
                    <ExamResultsCard
                        key={examId}
                        examName={rows[0].examName}
                        results={rows}
                        applications={applicationsByResult}
                        onApply={setApplyTarget}
                    />
                ))
            )}

            {applyTarget && (
                <ApplyReExamModal
                    key={`${applyTarget.examId}-${applyTarget.subjectId}`}
                    result={applyTarget}
                    onClose={() => setApplyTarget(null)}
                />
            )}
        </>
    );
}
