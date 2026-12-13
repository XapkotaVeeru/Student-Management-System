import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { CircleAlert, Lock, User } from "lucide-react";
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
            <form className="space-y-5" onSubmit={(e: FormEvent) => void handleSubmit(e)}>
                {error && (
                    <motion.div
                        role="alert"
                        initial={{ opacity: 0, x: 0 }}
                        animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
                        transition={{ duration: 0.4 }}
                        className="tone-red flex items-start gap-2 rounded-control px-3 py-2.5 text-sm font-medium"
                    >
                        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                        {error}
                    </motion.div>
                )}

                <TextField
                    label="Username"
                    icon={<User />}
                    value={username}
                    onChange={setUsername}
                    autoComplete="username"
                    error={submitted ? usernameError : undefined}
                />
                <TextField
                    label="Password"
                    icon={<Lock />}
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
                    <Link to="/register" className="font-semibold text-link underline-offset-4 hover:underline">
                        Create an account
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}