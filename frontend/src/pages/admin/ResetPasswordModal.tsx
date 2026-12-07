import { useState } from "react";
import type { FormEvent } from "react";
import { FormError } from "../../components/FormError";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { UserDto } from "../../lib/types";
import { passwordError } from "../../lib/validation";
import { TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ResetPasswordModalProps {
    user: UserDto;
    onClose: () => void;
}

export function ResetPasswordModal({ user, onClose }: ResetPasswordModalProps) {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<{ newPassword: string }, unknown>(
        (vars) => api.put<unknown>(`/user/${user.id}/reset-password`, vars),
        {
            success: `Password reset for ${user.username}`,
            onDone: onClose,
        },
    );

    const passwordProblem = passwordError(password);
    const confirmProblem = password === confirm ? undefined : "Passwords do not match";

    function submit() {
        setSubmitted(true);
        if (passwordProblem || confirmProblem) return;
        mutation.mutate({ newPassword: password });
    }

    return (
        <Modal
            open
            title={`Reset password for ${user.username}`}
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending}>
                        Reset password
                    </Button>
                </>
            }
        >
            <form
                className="space-y-4"
                onSubmit={(e: FormEvent) => {
                    e.preventDefault();
                    submit();
                }}
            >
                <p className="text-sm text-slate-600">
                    Choose a new password and share it with the user. They can change it after logging in.
                </p>
                <TextField
                    label="New password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    autoComplete="new-password"
                    hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
                    error={submitted ? passwordProblem : undefined}
                />
                <TextField
                    label="Confirm new password"
                    type="password"
                    value={confirm}
                    onChange={setConfirm}
                    autoComplete="new-password"
                    error={submitted ? confirmProblem : undefined}
                />
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
