import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { homePathFor } from "../auth/roles";
import { errorMessage } from "../lib/api";
import { requiredError } from "../lib/validation";
import { TextField } from "../ui/forms";
import { Button } from "../ui/primitives";
import { AuthLayout } from "./AuthLayout";

export function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const usernameError = requiredError(username, "Username");
    const passwordError = requiredError(password, "Password");

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSubmitted(true);
        setError(null);

        if (usernameError || passwordError) return;

        setSubmitting(true);
        try {
            const user = await login(username.trim(), password);
            navigate(homePathFor(user.role), { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout title="Welcome back" subtitle="Log in to see your classes, marks and results.">
            <form className="space-y-4" onSubmit={(e: FormEvent) => void handleSubmit(e)}>
                {error && (
                    <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <TextField
                    label="Username"
                    value={username}
                    onChange={setUsername}
                    autoComplete="username"
                    error={submitted ? usernameError : undefined}
                />
                <TextField
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    autoComplete="current-password"
                    error={submitted ? passwordError : undefined}
                />

                <Button type="submit" className="w-full" loading={submitting}>
                    Log in
                </Button>

                <p className="text-center text-sm text-slate-500">
                    New student?{" "}
                    <Link to="/register" className="font-medium text-indigo-700 underline underline-offset-2 hover:text-indigo-800">
                        Create an account
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}