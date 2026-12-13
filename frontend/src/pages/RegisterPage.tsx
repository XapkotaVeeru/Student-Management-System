import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { dateOfBirthError, maxLengthError, todayInput } from "../components/formRules";
import { GENDER_OPTIONS } from "../components/genderOptions";
import { api } from "../lib/api";
import { useApiMutation } from "../lib/hooks";
import type { Gender } from "../lib/types";
import { emailError, firstError, passwordError, requiredError, usernameError } from "../lib/validation";
import { FormGrid, PasswordStrength, SelectField, TextField } from "../ui/forms";
import { Button } from "../ui/primitives";
import { AuthLayout } from "./AuthLayout";

interface RegisterVars {
    email: string;
    username: string;
    password: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: Gender;
    phoneNumber: string;
    address: string;
}

export function RegisterPage() {
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [gender, setGender] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [done, setDone] = useState(false);

    const mutation = useApiMutation(
        (vars: RegisterVars) => api.post<void>("/auth/register", vars),
        {
            success: "Registration received",
            onDone: () => setDone(true),
        },
    );

    const errors = {
        email: emailError(email),
        username: usernameError(username),
        password: passwordError(password),
        confirm: password === confirm ? undefined : "Passwords do not match",
        firstName: firstError(requiredError(firstName, "First name"), maxLengthError(firstName, "First name", 50)),
        lastName: firstError(requiredError(lastName, "Last name"), maxLengthError(lastName, "Last name", 50)),
        dateOfBirth: dateOfBirthError(dateOfBirth),
        gender: requiredError(gender, "Gender"),
        phone: maxLengthError(phone, "Phone number", 50),
        address: firstError(requiredError(address, "Address"), maxLengthError(address, "Address", 150)),
    };

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSubmitted(true);

        if (Object.values(errors).some((error) => error !== undefined)) return;

        mutation.mutate({
            email: email.trim(),
            username: username.trim(),
            password,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            dateOfBirth: `${dateOfBirth}T00:00:00`,
            gender: gender as Gender,
            phoneNumber: phone.trim(),
            address: address.trim(),
        });
    }

    if (done) {
        return (
            <AuthLayout title="Registration received">
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="rounded-card border border-slate-200/80 bg-surface p-6 shadow-card"
                >
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.15, type: "spring", stiffness: 380, damping: 16 }}
                        className="tone-green flex h-12 w-12 items-center justify-center rounded-full"
                    >
                        <Check className="h-6 w-6" />
                    </motion.span>
                    <p className="mt-4 font-display text-lg font-semibold text-slate-900">An administrator will review your account</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        You can log in as soon as it is approved. Please check back later.
                    </p>
                    <Link to="/login" className="mt-5 inline-block">
                        <Button>Back to log in</Button>
                    </Link>
                </motion.div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Create an account" subtitle="Students register here and wait for approval">
            <form className="space-y-5" onSubmit={handleSubmit}>
                <FormGrid columns={2}>
                    <TextField
                        label="First name"
                        required
                        value={firstName}
                        onChange={setFirstName}
                        autoComplete="given-name"
                        error={submitted ? errors.firstName : undefined}
                    />
                    <TextField
                        label="Last name"
                        required
                        value={lastName}
                        onChange={setLastName}
                        autoComplete="family-name"
                        error={submitted ? errors.lastName : undefined}
                    />
                    <TextField
                        label="Date of birth"
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={setDateOfBirth}
                        max={todayInput()}
                        error={submitted ? errors.dateOfBirth : undefined}
                    />
                    <SelectField
                        label="Gender"
                        required
                        value={gender}
                        onChange={setGender}
                        options={GENDER_OPTIONS}
                        placeholder="Select gender"
                        error={submitted ? errors.gender : undefined}
                    />
                </FormGrid>
                <TextField
                    label="Phone number"
                    value={phone}
                    onChange={setPhone}
                    autoComplete="tel"
                    hint="Optional"
                    error={submitted ? errors.phone : undefined}
                />
                <TextField
                    label="Address"
                    required
                    value={address}
                    onChange={setAddress}
                    autoComplete="street-address"
                    error={submitted ? errors.address : undefined}
                />
                <TextField
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    autoComplete="email"
                    error={submitted ? errors.email : undefined}
                />
                <TextField
                    label="Username"
                    value={username}
                    onChange={setUsername}
                    autoComplete="username"
                    hint="3 to 50 characters"
                    error={submitted ? errors.username : undefined}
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
                <PasswordStrength value={password} />
                <TextField
                    label="Confirm password"
                    type="password"
                    value={confirm}
                    onChange={setConfirm}
                    autoComplete="new-password"
                    error={submitted ? errors.confirm : undefined}
                />

                <Button type="submit" className="w-full" loading={mutation.isPending}>
                    Register
                </Button>

                <p className="text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-link underline-offset-4 hover:underline">
                        Log in
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}