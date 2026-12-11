import { useState } from "react";
import type { ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Logo, ProgressRing } from "../ui/primitives";
import { cn } from "../ui/cn";

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

const SAMPLE_MARKS = [
    { subject: "Mathematics", mark: 86, color: "bg-indigo-500" },
    { subject: "English", mark: 74, color: "bg-sun" },
    { subject: "Physics", mark: 31, color: "bg-tomato", failed: true },
    { subject: "History", mark: 91, color: "bg-sky-400" },
];

// A report card that tilts toward the pointer. Hover a subject to see it in focus.
function ReportCard() {
    const [hovered, setHovered] = useState<string | null>(null);

    return (
        <div aria-hidden="true" className="w-full max-w-sm rounded-3xl bg-white p-6 text-ink shadow-2xl">
            <div className="flex items-start justify-between">
                <div>
                    <p className="font-display text-2xl font-bold leading-tight">Term report</p>
                    <p className="text-sm text-slate-500">Class 9B</p>
                </div>
                <Logo className="h-9 w-9" />
            </div>

            <ul className="mt-4 space-y-1">
                {SAMPLE_MARKS.map((row) => (
                    <li
                        key={row.subject}
                        onMouseEnter={() => setHovered(row.subject)}
                        onMouseLeave={() => setHovered(null)}
                        className={cn(
                            "flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors",
                            hovered === row.subject && "bg-slate-50",
                        )}
                    >
                        <span className={cn("h-3 w-3 shrink-0 rounded-full", row.color)} />
                        <span className="flex-1 text-sm font-medium">{row.subject}</span>
                        {row.failed && (
                            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                                Re-exam
                            </span>
                        )}
                        <ProgressRing value={row.mark} size={40} stroke={5} failed={row.failed} label={row.mark} />
                    </li>
                ))}
            </ul>
        </div>
    );
}

// Used by the login and register pages: a Bauhaus panel with an interactive report card, and the form beside it.
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    const mx = useMotionValue(0);
    const my = useMotionValue(0);

    const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 140, damping: 16 });
    const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 140, damping: 16 });
    const sunX = useSpring(useTransform(mx, [-0.5, 0.5], [30, -30]), { stiffness: 60, damping: 14 });
    const sunY = useSpring(useTransform(my, [-0.5, 0.5], [30, -30]), { stiffness: 60, damping: 14 });
    const blueX = useSpring(useTransform(mx, [-0.5, 0.5], [-20, 20]), { stiffness: 60, damping: 14 });
    const blueY = useSpring(useTransform(my, [-0.5, 0.5], [-20, 20]), { stiffness: 60, damping: 14 });

    return (
        <div className="grid min-h-full lg:grid-cols-[1.15fr_1fr]">
            <aside
                className="relative hidden h-screen flex-col justify-between self-start overflow-hidden bg-ink p-12 text-white lg:sticky lg:top-0 lg:flex"
                onMouseMove={(event) => {
                    const box = event.currentTarget.getBoundingClientRect();
                    mx.set((event.clientX - box.left) / box.width - 0.5);
                    my.set((event.clientY - box.top) / box.height - 0.5);
                }}
                onMouseLeave={() => {
                    mx.set(0);
                    my.set(0);
                }}
            >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    <motion.span style={{ x: sunX, y: sunY }} className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-sun" />
                    <motion.span
                        style={{ x: blueX, y: blueY }}
                        className="absolute -bottom-24 -left-24 h-96 w-96 rounded-tr-[12rem] bg-indigo-600"
                    />
                    <span className="shape-triangle absolute bottom-24 right-16 h-24 w-24 bg-tomato" />
                </div>

                <div className="relative flex items-center gap-3">
                    <Logo className="h-10 w-10" />
                    <span className="font-display text-xl font-bold">School Management</span>
                </div>

                <div className="relative">
                    <p className="max-w-md font-display text-5xl font-bold leading-[1.02]">
                        See where every student stands.
                    </p>
                    <p className="mt-4 max-w-sm text-sm text-white/70">
                        Teachers enter marks, admins review them, and students see their results once an exam is
                        published.
                    </p>
                </div>

                <motion.div
                    style={{ rotateX, rotateY, transformPerspective: 900 }}
                    className="relative flex justify-center [@media(max-height:760px)]:hidden"
                >
                    <ReportCard />
                </motion.div>
            </aside>

            <div className="flex items-center justify-center px-4 py-10">
                <div className="w-full max-w-md">
                    <div className="mb-8 flex items-center gap-2 lg:hidden">
                        <Logo className="h-9 w-9" />
                        <span className="font-display text-lg font-bold">School Management</span>
                    </div>
                    <h1 className="text-4xl text-slate-900">{title}</h1>
                    {subtitle && <p className="mb-7 mt-2 text-sm text-slate-500">{subtitle}</p>}
                    {!subtitle && <div className="mb-7" />}
                    {children}
                </div>
            </div>
        </div>
    );
}