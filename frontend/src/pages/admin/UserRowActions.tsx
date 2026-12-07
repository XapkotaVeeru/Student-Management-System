import { useState } from "react";
import { ToggleActiveButton } from "../../components/ToggleActiveButton";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { UserDto } from "../../lib/types";
import { ConfirmDialog } from "../../ui/Modal";
import { Button } from "../../ui/primitives";
import { ApproveUserModal } from "./ApproveUserModal";
import { ResetPasswordModal } from "./ResetPasswordModal";

interface UserRowActionsProps {
    user: UserDto;
    // True for the administrator who is logged in (they cannot deactivate themselves).
    isSelf: boolean;
    // True for a registered student who has not been approved yet.
    isPendingApproval: boolean;
}

// The server ignores the profile fields when a registration is rejected.
const REJECT_BODY = {
    isApproved: false,
    firstName: "",
    lastName: "",
    gender: "Other",
    phoneNumber: "",
    address: "",
    schoolClassId: 0,
};

export function UserRowActions({ user, isSelf, isPendingApproval }: UserRowActionsProps) {
    const [approveOpen, setApproveOpen] = useState(false);
    const [rejectOpen, setRejectOpen] = useState(false);
    const [resetOpen, setResetOpen] = useState(false);

    const rejectMutation = useApiMutation<void, unknown>(
        () => api.put<unknown>(`/user/${user.id}/approve`, REJECT_BODY),
        {
            success: `Registration from ${user.username} was rejected. The account stays inactive.`,
            invalidate: ["/user"],
            onDone: () => setRejectOpen(false),
        },
    );

    return (
        <div className="flex flex-wrap justify-end gap-2">
            {isPendingApproval ? (
                <>
                    <Button size="sm" onClick={() => setApproveOpen(true)}>
                        Approve
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setRejectOpen(true)}>
                        Reject
                    </Button>
                </>
            ) : (
                <ToggleActiveButton
                    path="/user"
                    id={user.id}
                    active={user.isActive}
                    noun="user"
                    name={user.username}
                    invalidate={["/user", "/student", "/teacher"]}
                    deactivateHint="They will no longer be able to log in."
                    disabled={isSelf && user.isActive}
                    title={isSelf && user.isActive ? "You cannot deactivate your own account" : undefined}
                />
            )}

            {!isSelf && (
                <Button size="sm" variant="ghost" onClick={() => setResetOpen(true)}>
                    Reset password
                </Button>
            )}

            {approveOpen && <ApproveUserModal user={user} onClose={() => setApproveOpen(false)} />}
            {resetOpen && <ResetPasswordModal user={user} onClose={() => setResetOpen(false)} />}

            <ConfirmDialog
                open={rejectOpen}
                title="Reject registration"
                message={`Reject the registration from ${user.username}? The account stays inactive and they cannot log in. You can still approve it later.`}
                confirmLabel="Reject"
                danger
                loading={rejectMutation.isPending}
                onConfirm={() => rejectMutation.mutate()}
                onCancel={() => setRejectOpen(false)}
            />
        </div>
    );
}
