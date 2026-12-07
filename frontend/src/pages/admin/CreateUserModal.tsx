import { useState } from "react";
import type { FormEvent } from "react";
import { FormError } from "../../components/FormError";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { Role, UserDto } from "../../lib/types";
import { emailError, passwordError, usernameError } from "../../lib/validation";
import { SelectField, TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface CreateUserVars {
    username: string;
    email: string;
    password: string;
    userRole: Role;
}

const ROLE_OPTIONS = [
    { value: "Teacher", label: "Teacher" },
    { value: "Student", label: "Student" },
    { value: "Admin", label: "Admin" },
];

export function CreateUserModal({ onClose }: { onClose: () => void }) {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("Teacher");
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<CreateUserVars, UserDto>(
        (vars) => api.post<UserDto>("/user", vars),
        {
            success: "User created",
            invalidate: ["/user", "/student", "/teacher"],
            onDone: onClose,
        },
    );

    const errors = {
        username: usernameError(username),
        email: emailError(email),
        password: passwordError(password),
    };

    function submit() {
        setSubmitted(true);
        if (errors.username || errors.email || errors.password) return;

        mutation.mutate({
            username: username.trim(),
            email: email.trim(),
            password,
            userRole: role as Role,
        });
    }

    return (
        <Modal
            open
            title="Add user"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending}>
                        Create user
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
                <SelectField
                    label="Role"
                    value={role}
                    onChange={setRole}
                    options={ROLE_OPTIONS}
                    hint="Students who register themselves appear in the list as awaiting approval."
                />
                <TextField
                    label="Username"
                    value={username}
                    onChange={setUsername}
                    autoComplete="off"
                    hint="3 to 50 characters"
                    error={submitted ? errors.username : undefined}
                />
                <TextField
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    autoComplete="off"
                    error={submitted ? errors.email : undefined}
                />
                <TextField
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    autoComplete="new-password"
                    hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
                    error={submitted ? errors.password : undefined}
                />
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}
