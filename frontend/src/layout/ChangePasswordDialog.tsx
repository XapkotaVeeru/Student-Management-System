import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { api } from "../lib/api";
import { useApiMutation } from "../lib/hooks";
import { passwordError, requiredError } from "../lib/validation";
import { TextField } from "../ui/forms";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/primitives";

interface ChangePasswordDialogProps {
    open: boolean;
    onClose: () => void;
}

export function ChangePasswordDialog({ open, onClose }: ChangePasswordDialogProps) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [submitted, setSubmitted] = useState(false);

    function reset() {
        setCurrent("");
        setNext("");
        setConfirm("");
        setSubmitted(false);
    }

    const mutation = useApiMutation(
        (vars: { currentPassword: string; newPassword: string }) => api.put<void>("/auth/change-password", vars),
        {
            success: "Password changed. Please log in with your new password.",
            // The server ends every other session when the password changes, so sign in again here too.
            onDone: () => {
                reset();
                onClose();
                void logout().then(() => navigate("/login", { replace: true }));
            },
        },
    );

    const currentError = requiredError(current, "Current password");
    const nextError = passwordError(next);
    const confirmError = next === confirm ? undefined : "Passwords do not match";

    function submit() {
        setSubmitted(true);
        if (currentError || nextError || confirmError) return;
        mutation.mutate({ currentPassword: current, newPassword: next });
    }

    function handleClose() {
        reset();
        onClose();
    }

    return (
        <Modal
            open={open}
            title="Change password"
            onClose={handleClose}
            footer={
                <>
                    <Button variant="secondary" onClick={handleClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending}>
                        Change password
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
                <TextField
                    label="Current password"
                    type="password"
                    value={current}
                    onChange={setCurrent}
                    autoComplete="current-password"
                    error={submitted ? currentError : undefined}
                />
                <TextField
                    label="New password"
                    type="password"
                    value={next}
                    onChange={setNext}
                    autoComplete="new-password"
                    hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
                    error={submitted ? nextError : undefined}
                />
                <TextField
                    label="Confirm new password"
                    type="password"
                    value={confirm}
                    onChange={setConfirm}
                    autoComplete="new-password"
                    error={submitted ? confirmError : undefined}
                />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}