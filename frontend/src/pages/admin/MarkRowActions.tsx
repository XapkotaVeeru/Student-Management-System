import { useState } from "react";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { MarkDto } from "../../lib/types";
import { ConfirmDialog } from "../../ui/Modal";
import { Button } from "../../ui/primitives";
import { ReviewMarkModal } from "./ReviewMarkModal";

export function MarkRowActions({ mark }: { mark: MarkDto }) {
    const [reviewOpen, setReviewOpen] = useState(false);
    const [publishOpen, setPublishOpen] = useState(false);

    // For re-exam marks the id in the URL is the MARK id.
    const publishMutation = useApiMutation<void, unknown>(
        () => api.put<unknown>(`/admin/re-exams/${mark.id}/publish`),
        {
            success: "Re-exam result published",
            invalidate: ["/admin/marks", "/admin/re-exams"],
            onDone: () => setPublishOpen(false),
        },
    );

    const canReview = mark.status === "Submitted";
    const canPublish = mark.isReExam && mark.status === "Approved" && !mark.isPublished;

    if (!canReview && !canPublish) {
        return <span className="text-slate-400">-</span>;
    }

    return (
        <div className="flex flex-wrap justify-end gap-2">
            {canReview && (
                <Button size="sm" onClick={() => setReviewOpen(true)}>
                    Review
                </Button>
            )}
            {canPublish && (
                <Button size="sm" onClick={() => setPublishOpen(true)}>
                    Publish
                </Button>
            )}

            {reviewOpen && <ReviewMarkModal mark={mark} onClose={() => setReviewOpen(false)} />}

            <ConfirmDialog
                open={publishOpen}
                title="Publish re-exam result"
                message="Publish this approved re-exam mark? The student will see the new result."
                confirmLabel="Publish"
                loading={publishMutation.isPending}
                onConfirm={() => publishMutation.mutate()}
                onCancel={() => setPublishOpen(false)}
            />
        </div>
    );
}
