import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/api";
import { useApiMutation } from "../lib/hooks";
import type { TeacherDto } from "../lib/types";
import { emailError, firstError } from "../lib/validation";
import { FormGrid, TextField } from "../ui/forms";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/primitives";
import { FormError } from "./FormError";
import { changedBlankError, maxLengthError } from "./formRules";

// Only the fields that changed are sent.
interface UpdateTeacherBody {
    firstName?: string;
    lastName?: string;
    email?: string;
    phoneNumber?: string;
}

interface TeacherEditModalProps {
    teacher: TeacherDto;
    // "admin" = an administrator editing a teacher. "self" = a teacher editing their own profile.
    mode: "admin" | "self";
    onClose: () => void;
}

export function TeacherEditModal({ teacher, mode, onClose }: TeacherEditModalProps) {
    const isAdmin = mode === "admin";
    const originalPhone = teacher.phoneNumber ?? "";

    const [firstName, setFirstName] = useState(teacher.firstName);
    const [lastName, setLastName] = useState(teacher.lastName);
    const [email, setEmail] = useState(teacher.email);
    const [phone, setPhone] = useState(originalPhone);
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<UpdateTeacherBody, unknown>(
        (vars) => api.put<unknown>(`/teacher/${teacher.id}`, vars),
        {
            success: isAdmin ? "Teacher updated" : "Profile updated",
            invalidate: ["/teacher"],
            onDone: onClose,
        },
    );

    const errors = {
        firstName: firstError(
            changedBlankError(firstName, teacher.firstName, "First name"),
            maxLengthError(firstName, "First name", 50),
        ),
        lastName: firstError(
            changedBlankError(lastName, teacher.lastName, "Last name"),
            maxLengthError(lastName, "Last name", 50),
        ),
        email: firstError(emailError(email), maxLengthError(email, "Email", 150)),
        // Phone numbers must be unique, so an existing number can be changed but not emptied.
        phone: firstError(
            originalPhone && !phone.trim() ? "Phone number cannot be removed" : undefined,
            maxLengthError(phone, "Phone number", 50),
        ),
    };

    const body: UpdateTeacherBody = {};
    if (firstName.trim() !== teacher.firstName) body.firstName = firstName.trim();
    if (lastName.trim() !== teacher.lastName) body.lastName = lastName.trim();
    if (email.trim() !== teacher.email) body.email = email.trim();
    if (phone.trim() && phone.trim() !== originalPhone) body.phoneNumber = phone.trim();

    const hasErrors = Object.values(errors).some((error) => error !== undefined);
    const hasChanges = Object.keys(body).length > 0;

    function submit() {
        setSubmitted(true);
        if (hasErrors || !hasChanges) return;
        mutation.mutate(body);
    }

    const show = (error: string | undefined) => (submitted ? error : undefined);

    return (
        <Modal
            open
            wide
            title={isAdmin ? "Edit teacher" : "Edit my profile"}
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={!hasChanges}>
                        Save changes
                    </Button>
                </>
            }
        >
            <form
                onSubmit={(e: FormEvent) => {
                    e.preventDefault();
                    submit();
                }}
            >
                <FormGrid columns={2}>
                    <TextField label="First name" value={firstName} onChange={setFirstName} error={show(errors.firstName)} />
                    <TextField label="Last name" value={lastName} onChange={setLastName} error={show(errors.lastName)} />
                    <TextField
                        label="Email"
                        type="email"
                        value={email}
                        onChange={setEmail}
                        autoComplete="email"
                        error={show(errors.email)}
                    />
                    <TextField
                        label="Phone number"
                        value={phone}
                        onChange={setPhone}
                        hint="Each phone number can belong to one teacher only"
                        error={show(errors.phone)}
                    />
                </FormGrid>
                {!hasChanges && submitted && <p className="mt-4 text-sm text-slate-500">You have not changed anything yet.</p>}
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
