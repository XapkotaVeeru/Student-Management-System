import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { classOptions, useActiveClasses } from "../../components/classLookups";
import { FormError } from "../../components/FormError";
import { dateOfBirthError, maxLengthError, todayInput } from "../../components/formRules";
import { GENDER_OPTIONS } from "../../components/genderOptions";
import { api } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { useApiMutation, usePaged } from "../../lib/hooks";
import type { Gender, StudentDto, UserDto } from "../../lib/types";
import { firstError, requiredError } from "../../lib/validation";
import { FormGrid, SelectField, TextField } from "../../ui/forms";
import { Modal } from "../../ui/Modal";
import { Button } from "../../ui/primitives";

interface ApproveVars {
    isApproved: boolean;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: Gender;
    phoneNumber: string;
    address: string;
    schoolClassId: number;
}

interface ApproveUserModalProps {
    user: UserDto;
    onClose: () => void;
}

export function ApproveUserModal({ user, onClose }: ApproveUserModalProps) {
    const classes = useActiveClasses();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [gender, setGender] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [classId, setClassId] = useState("");
    const [submitted, setSubmitted] = useState(false);

    // Details the student typed when registering (a registration from before this change has none).
    const registration = usePaged<StudentDto>("/student", { search: user.email, isActive: false, pageSize: 5 });

    useEffect(() => {
        const saved = registration.data?.items.find(
            (student) => student.email.toLowerCase() === user.email.toLowerCase(),
        );
        if (!saved) return;
        setFirstName(saved.firstName);
        setLastName(saved.lastName);
        setDateOfBirth(saved.dateOfBirth ? saved.dateOfBirth.slice(0, 10) : "");
        setGender(saved.gender ?? "");
        setPhone(saved.phoneNumber ?? "");
        setAddress(saved.address);
    }, [registration.data, user.email]);

    const mutation = useApiMutation<ApproveVars, unknown>(
        (vars) => api.put<unknown>(`/user/${user.id}/approve`, vars),
        {
            success: `${user.username} was approved and can now log in`,
            invalidate: ["/user", "/student"],
            onDone: onClose,
        },
    );

    const errors = {
        firstName: firstError(requiredError(firstName, "First name"), maxLengthError(firstName, "First name", 50)),
        lastName: firstError(requiredError(lastName, "Last name"), maxLengthError(lastName, "Last name", 50)),
        dateOfBirth: dateOfBirthError(dateOfBirth),
        gender: requiredError(gender, "Gender"),
        phone: maxLengthError(phone, "Phone number", 50),
        address: firstError(requiredError(address, "Address"), maxLengthError(address, "Address", 150)),
        classId: requiredError(classId, "Class"),
    };

    function submit() {
        setSubmitted(true);
        if (Object.values(errors).some((error) => error !== undefined)) return;

        mutation.mutate({
            isApproved: true,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            dateOfBirth: `${dateOfBirth}T00:00:00`,
            gender: gender as Gender,
            phoneNumber: phone.trim(),
            address: address.trim(),
            schoolClassId: Number(classId),
        });
    }

    const show = (error: string | undefined) => (submitted ? error : undefined);
    const noClasses = !classes.isLoading && !classes.isError && (classes.data?.items.length ?? 0) === 0;

    return (
        <Modal
            open
            wide
            title="Approve student"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={submit} loading={mutation.isPending} disabled={noClasses}>
                        Approve student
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
                <div className="mb-5 rounded-lg bg-slate-50 px-4 py-3">
                    <p className="text-sm font-medium text-slate-900">{user.username}</p>
                    <p className="text-sm text-slate-600">{user.email}</p>
                    <p className="text-xs text-slate-500">Registered on {formatDate(user.createdAt)}</p>
                </div>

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
                    <SelectField
                        label="Class"
                        required
                        value={classId}
                        onChange={setClassId}
                        options={classOptions(classes.data?.items ?? [])}
                        placeholder={classes.isLoading ? "Loading classes..." : "Select a class"}
                        disabled={classes.isLoading}
                        hint={noClasses ? "There are no active classes. Create one first." : undefined}
                        error={show(errors.classId) ?? (classes.isError ? "Could not load the classes" : undefined)}
                    />
                </FormGrid>
                <div className="mt-4">
                    <TextField
                        label="Address"
                        required
                        value={address}
                        onChange={setAddress}
                        error={show(errors.address)}
                    />
                </div>

                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}