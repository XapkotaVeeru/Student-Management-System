import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useApiMutation } from "../lib/hooks";
import { emailError, passwordError, usernameError } from "../lib/validation";
import { TextField } from "../ui/forms";
import { Button } from "../ui/primitives";
import { AuthLayout } from "./AuthLayout";

interface RegisterVars {
    email: string;
    username: string;
    password: string;
}

export function RegisterPage() {
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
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
    };

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSubmitted(true);

        if (errors.email || errors.username || errors.password || errors.confirm) return;

        mutation.mutate({ email: email.trim(), username: username.trim(), password });
    }

    if (done) {
        return (
            <AuthLayout title="Registration received">
                <p className="text-sm text-slate-600">
                    Thank you. An administrator must approve your account before you can log in. Please check back
                    later.
                </p>
                <Link
                    to="/login"
                    className="mt-5 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                    Back to log in
                </Link>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Create an account" subtitle="Students register here and wait for approval">
            <form className="space-y-4" onSubmit={handleSubmit}>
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
                    <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
                        Log in
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}