import type { ReactNode } from "react";
import { Crest } from "../ui/primitives";

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

const SAMPLE_MARKS = [
    { subject: "Mathematics", mark: 86 },
    { subject: "English", mark: 74 },
    { subject: "Physics", mark: 38, failed: true },
    { subject: "History", mark: 91 },
];

// Used by the login and register pages: a chalkboard panel with a sample report card, and the form beside it.
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    return (
        <div className="grid min-h-full lg:grid-cols-[1.1fr_1fr]">
            <aside className="chalkboard ruled relative hidden h-screen flex-col justify-between self-start p-12 text-white lg:sticky lg:top-0 lg:flex">
                <div className="flex items-center gap-3">
                    <Crest className="h-9 w-9" />
                    <span className="font-display text-xl">School Management</span>
                </div>

                <div>
                    <p className="max-w-md font-display text-4xl leading-tight">
                        Every mark, from first draft to final result.
                    </p>
                    <p className="mt-4 max-w-sm text-sm text-white/70">
                        Teachers enter marks, admins review them, and students see their results once an exam is
                        published.
                    </p>
                </div>

                {/* A sample report card: decoration only */}
                <div
                    aria-hidden="true"
                    className="w-full max-w-sm -rotate-2 rounded-md bg-paper p-5 text-slate-900 shadow-2xl"
                >
                    <p className="font-display text-xl">Term report</p>
                    <p className="text-xs text-slate-500">Class 9B</p>
                    <ul className="mt-3 divide-y divide-slate-200 text-sm">
                        {SAMPLE_MARKS.map((row) => (
                            <li key={row.subject} className="flex items-center justify-between py-2">
                                <span>{row.subject}</span>
                                {row.failed ? (
                                    <span className="circled font-hand text-2xl leading-none text-pen">{row.mark}</span>
                                ) : (
                                    <span className="font-display text-lg text-indigo-800">{row.mark}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 font-hand text-xl leading-tight text-pen">Re-exam recommended</p>
                </div>
            </aside>

            <div className="flex items-center justify-center px-4 py-10">
                <div className="w-full max-w-md">
                    <div className="mb-6 flex items-center gap-2 text-board lg:hidden">
                        <Crest className="h-7 w-7" />
                        <span className="font-display text-lg">School Management</span>
                    </div>
                    <h1 className="text-3xl text-slate-900">{title}</h1>
                    {subtitle && <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>}
                    {!subtitle && <div className="mb-6" />}
                    {children}
                </div>
            </div>
        </div>
    );
}