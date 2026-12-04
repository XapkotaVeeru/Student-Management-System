import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/api";
import { isoToDateInput } from "../lib/format";
import { useApiMutation } from "../lib/hooks";
import type { Gender, StudentDto } from "../lib/types";
import { emailError, firstError } from "../lib/validation";
import { FormGrid, SelectField, TextField } from "../ui/forms";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/primitives";
import { classChoices, useActiveClasses, useAllClasses } from "./classLookups";
import { FormError } from "./FormError";
import { changedBlankError, dateOfBirthError, maxLengthError, todayInput } from "./formRules";
import { GENDER_OPTIONS } from "./genderOptions";

// Only the fields that changed are sent.
interface UpdateStudentBody {
    firstName?: string;
    lastName?: string;
    email?: string;
    dateOfBirth?: string;
    phoneNumber?: string;
    gender?: Gender;
    address?: string;
    schoolClassId?: number;
    admissionNumber?: string;
}

interface StudentEditModalProps {
    student: StudentDto;
    // "admin" can also change the class and admission number. "self" is a student editing their own profile.
    mode: "admin" | "self";
    onClose: () => void;
}

export function StudentEditModal({ student, mode, onClose }: StudentEditModalProps) {
    const isAdmin = mode === "admin";

    // Class dropdown data (admin only: /class is an admin endpoint).
    const activeClasses = useActiveClasses(isAdmin);
    const allClasses = useAllClasses(isAdmin);

    const originalDob = isoToDateInput(student.dateOfBirth);
    const originalPhone = student.phoneNumber ?? "";
    const originalClass = student.schoolClassId === null ? "" : String(student.schoolClassId);

    const [firstName, setFirstName] = useState(student.firstName);
    const [lastName, setLastName] = useState(student.lastName);
    const [email, setEmail] = useState(student.email);
    const [dateOfBirth, setDateOfBirth] = useState(originalDob);
    const [gender, setGender] = useState<string>(student.gender ?? "");
    const [phone, setPhone] = useState(originalPhone);
    const [address, setAddress] = useState(student.address);
    const [classId, setClassId] = useState(originalClass);
    const [admissionNumber, setAdmissionNumber] = useState(student.admissionNumber);
    const [submitted, setSubmitted] = useState(false);

    const mutation = useApiMutation<UpdateStudentBody, unknown>(
        (vars) => api.put<unknown>(`/student/${student.id}`, vars),
        {
            success: isAdmin ? "Student updated" : "Profile updated",
            invalidate: ["/student"],
            onDone: onClose,
        },
    );

    const errors = {
        firstName: firstError(
            changedBlankError(firstName, student.firstName, "First name"),
            maxLengthError(firstName, "First name", 50),
        ),
        lastName: firstError(
            changedBlankError(lastName, student.lastName, "Last name"),
            maxLengthError(lastName, "Last name", 50),
        ),
        email: firstError(emailError(email), maxLengthError(email, "Email", 150)),
        dateOfBirth:
            dateOfBirth === originalDob
                ? undefined
                : dateOfBirth === ""
                    ? "Date of birth cannot be removed"
                    : dateOfBirthError(dateOfBirth),
        phone: maxLengthError(phone, "Phone number", 50),
        address: maxLengthError(address, "Address", 150),
        admissionNumber: isAdmin ? maxLengthError(admissionNumber, "Admission number", 50) : undefined,
    };

    // Build the request from the fields that really changed.
    const body: UpdateStudentBody = {};
    if (firstName.trim() !== student.firstName) body.firstName = firstName.trim();
    if (lastName.trim() !== student.lastName) body.lastName = lastName.trim();
    if (email.trim() !== student.email) body.email = email.trim();
    if (dateOfBirth && dateOfBirth !== originalDob) body.dateOfBirth = `${dateOfBirth}T00:00:00`;
    if (phone.trim() !== originalPhone) body.phoneNumber = phone.trim(); // empty text clears the phone number
    if (gender && gender !== student.gender) body.gender = gender as Gender;
    if (address.trim() !== student.address) body.address = address.trim();
    if (isAdmin) {
        if (classId && classId !== originalClass) body.schoolClassId = Number(classId);
        if (admissionNumber.trim() !== student.admissionNumber) body.admissionNumber = admissionNumber.trim();
    }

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
            title={isAdmin ? "Edit student" : "Edit my profile"}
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
                        hint="Leave empty to remove it"
                        error={show(errors.phone)}
                    />
                    <TextField
                        label="Date of birth"
                        type="date"
                        value={dateOfBirth}
                        onChange={setDateOfBirth}
                        max={todayInput()}
                        error={show(errors.dateOfBirth)}
                    />
                    <SelectField
                        label="Gender"
                        value={gender}
                        onChange={setGender}
                        options={GENDER_OPTIONS}
                        placeholder={student.gender === null ? "Not set" : undefined}
                    />
                    <TextField label="Address" value={address} onChange={setAddress} error={show(errors.address)} />
                    {isAdmin && (
                        <SelectField
                            label="Class"
                            value={classId}
                            onChange={setClassId}
                            options={classChoices(
                                activeClasses.data?.items ?? [],
                                allClasses.data?.items ?? [],
                                student.schoolClassId,
                            )}
                            placeholder={student.schoolClassId === null ? "Not assigned" : undefined}
                            disabled={activeClasses.isLoading}
                        />
                    )}
                    {isAdmin && (
                        <TextField
                            label="Admission number"
                            value={admissionNumber}
                            onChange={setAdmissionNumber}
                            error={show(errors.admissionNumber)}
                        />
                    )}
                </FormGrid>
                {!hasChanges && submitted && <p className="mt-4 text-sm text-slate-500">You have not changed anything yet.</p>}
                <FormError message={mutation.error?.message} />
                <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
            </form>
        </Modal>
    );
}