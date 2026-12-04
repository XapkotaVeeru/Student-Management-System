import type { ReactNode } from "react";
import { Card } from "../ui/primitives";

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

// The centered card used by the login and register pages.
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    return (
        <div className="flex min-h-full items-center justify-center bg-slate-100 px-4 py-10">
            <div className="w-full max-w-md">
                <div className="mb-6 text-center">
                    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">School Management</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-900">{title}</h1>
                    {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
                </div>
                <Card className="p-6">{children}</Card>
            </div>
        </div>
    );
}