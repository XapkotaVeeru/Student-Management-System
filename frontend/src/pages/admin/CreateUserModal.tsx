import { useState } from "react";
import type { FormEvent } from "react";
import { classOptions, useActiveClasses } from "../../components/classLookups";
import { FormError } from "../../components/FormError";
import { dateOfBirthError, maxLengthError, todayInput } from "../../components/formRules";
import { GENDER_OPTIONS } from "../../components/genderOptions";
import { api } from "../../lib/api";
import { useApiMutation } from "../../lib/hooks";
import type { Gender, Role, UserDto } from "../../lib/types";
import { emailError, firstError, passwordError, requiredError, usernameError } from "../../lib/validation";
import { FormGrid, SelectField, TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface CreateUserVars {
    username: string;
    email: string;
    password: string;
    userRole: Role;
    // Teacher and Student only
    firstName?: string;
    lastName?: string;
    gender?: Gender;
    phoneNumber?: string;
    // Student only
    dateOfBirth?: string;
    address?: string;
    schoolClassId?: number;
}

const ROLE_OPTIONS = [
    { value: "Teacher", label: "Teacher" },
    { value: "Student", label: "Student" },
    { value: "Admin", label: "Admin" },
];

export function CreateUserModal({ onClose }: { onClose: () => void }) {
    const classes = useActiveClasses();

    const [role, setRole] = useState("Teacher");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [gender, setGender] = useState("");
    const [phone, setPhone] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [address, setAddress] = useState("");
    const [classId, setClassId] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const isAdmin = role === "Admin";
    const isStudent = role === "Student";

    const mutation = useApiMutation<CreateUserVars, UserDto>(
        (vars) => api.post<UserDto>("/user", vars),
        {
            success: "User created",
            invalidate: ["/user", "/student", "/teacher"],
            onDone: onClose,
        },
    );

    // Only the fields shown for the chosen role are checked.
    const errors = {
        username: usernameError(username),
        email: emailError(email),
        password: passwordError(password),
        firstName: isAdmin
            ? undefined
            : firstError(requiredError(firstName, "First name"), maxLengthError(firstName, "First name", 50)),
        lastName: isAdmin
            ? undefined
            : firstError(requiredError(lastName, "Last name"), maxLengthError(lastName, "Last name", 50)),
        gender: isAdmin ? undefined : requiredError(gender, "Gender"),
        phone: isAdmin ? undefined : maxLengthError(phone, "Phone number", 50),
        dateOfBirth: isStudent ? dateOfBirthError(dateOfBirth) : undefined,
        address: isStudent
            ? firstError(requiredError(address, "Address"), maxLengthError(address, "Address", 150))
            : undefined,
    };

    function submit() {
        setSubmitted(true);
        if (Object.values(errors).some((error) => error !== undefined)) return;

        const vars: CreateUserVars = {
            username: username.trim(),
            email: email.trim(),
            password,
            userRole: role as Role,
        };

        if (!isAdmin) {
            vars.firstName = firstName.trim();
            vars.lastName = lastName.trim();
            vars.gender = gender as Gender;
            vars.phoneNumber = phone.trim();
        }

        if (isStudent) {
            vars.dateOfBirth = `${dateOfBirth}T00:00:00`;
            vars.address = address.trim();
            if (classId) vars.schoolClassId = Number(classId);
        }

        mutation.mutate(vars);
    }

    const show = (error: string | undefined) => (submitted ? error : undefined);

    return (
        <Modal
            open
            wide={!isAdmin}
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

                <FormGrid columns={isAdmin ? 1 : 2}>
                    <TextField
                        label="Username"
                        value={username}
                        onChange={setUsername}
                        autoComplete="off"
                        hint="3 to 50 characters"
                        error={show(errors.username)}
                    />
                    <TextField
                        label="Email"
                        type="email"
                        value={email}
                        onChange={setEmail}
                        autoComplete="off"
                        error={show(errors.email)}
                    />
                </FormGrid>

                <TextField
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    autoComplete="new-password"
                    hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
                    error={show(errors.password)}
                />

                {!isAdmin && (
                    <>
                        <FormGrid columns={2}>
                            <TextField
                                label="First name"
                                required
                                value={firstName}
                                onChange={setFirstName}
                                error={show(errors.firstName)}
                            />
                            <TextField
                                label="Last name"
                                required
                                value={lastName}
                                onChange={setLastName}
                                error={show(errors.lastName)}
                            />
                            <SelectField
                                label="Gender"
                                required
                                value={gender}
                                onChange={setGender}
                                options={GENDER_OPTIONS}
                                placeholder="Select gender"
                                error={show(errors.gender)}
                            />
                            <TextField
                                label="Phone number"
                                value={phone}
                                onChange={setPhone}
                                hint="Optional"
                                error={show(errors.phone)}
                            />

                            {isStudent && (
                                <>
                                    <TextField
                                        label="Date of birth"
                                        type="date"
                                        required
                                        value={dateOfBirth}
                                        onChange={setDateOfBirth}
                                        max={todayInput()}
                                        error={show(errors.dateOfBirth)}
                                    />
                                    <SelectField
                                        label="Class"
                                        value={classId}
                                        onChange={setClassId}
                                        options={classOptions(classes.data?.items ?? [])}
                                        placeholder={classes.isLoading ? "Loading classes..." : "No class yet"}
                                        disabled={classes.isLoading}
                                        hint="Optional"
                                        error={classes.isError ? "Could not load the classes" : undefined}
                                    />
                                </>
                            )}
                        </FormGrid>

                        {isStudent && (
                            <TextField
                                label="Address"
                                required
                                value={address}
                                onChange={setAddress}
                                error={show(errors.address)}
                            />
                        )}
                    </>
                )}

                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}