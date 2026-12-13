import type { ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { Logo } from "../ui/primitives";
import { useTheme } from "../ui/theme";
import { AuthDemo } from "./AuthDemo";

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

// Used by the login and register pages: a brand panel with a live preview of the app, and the form beside it.
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    const { resolved, toggle } = useTheme();

    const mx = useMotionValue(0);
    const my = useMotionValue(0);

    const sunX = useSpring(useTransform(mx, [-0.5, 0.5], [30, -30]), { stiffness: 60, damping: 14 });
    const sunY = useSpring(useTransform(my, [-0.5, 0.5], [30, -30]), { stiffness: 60, damping: 14 });
    const blueX = useSpring(useTransform(mx, [-0.5, 0.5], [-22, 22]), { stiffness: 60, damping: 14 });
    const blueY = useSpring(useTransform(my, [-0.5, 0.5], [-22, 22]), { stiffness: 60, damping: 14 });
    const triX = useSpring(useTransform(mx, [-0.5, 0.5], [14, -14]), { stiffness: 80, damping: 16 });
    const triY = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), { stiffness: 80, damping: 16 });

    return (
        <div className="grid min-h-full lg:grid-cols-[1.1fr_1fr]">
            {/* The form comes first in the page order (so keyboard users reach it first) and is shown on the right. */}
            <div className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:order-2">
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-control text-slate-500 transition-colors hover:bg-surface hover:text-slate-900 sm:right-6 sm:top-6"
                >
                    {resolved === "dark" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-md"
                >
                    <div className="mb-8 flex items-center gap-2.5 lg:hidden">
                        <Logo className="h-9 w-9" />
                        <span className="font-display text-lg font-bold text-slate-900">School Management</span>
                    </div>
                    <h1 className="text-3xl text-slate-900 sm:text-4xl">{title}</h1>
                    {subtitle ? <p className="mb-7 mt-2 text-sm text-slate-500">{subtitle}</p> : <div className="mb-7" />}
                    {children}
                </motion.div>
            </div>

            <aside
                className="relative hidden h-screen flex-col justify-between self-start overflow-hidden bg-ink p-12 text-white lg:sticky lg:top-0 lg:order-1 lg:flex"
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
                    <motion.span style={{ x: sunX, y: sunY }} className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sun" />
                    <motion.span
                        style={{ x: blueX, y: blueY }}
                        className="absolute -bottom-28 -left-28 h-[26rem] w-[26rem] rounded-tr-[13rem] bg-indigo-600"
                    />
                    <motion.span style={{ x: triX, y: triY }} className="shape-triangle absolute bottom-28 right-14 h-24 w-24 bg-tomato" />
                    <svg className="absolute -right-40 top-1/3 h-[560px] w-[560px]" viewBox="0 0 560 560" fill="none">
                        <circle cx="280" cy="280" r="140" stroke="white" strokeOpacity="0.07" />
                        <circle cx="280" cy="280" r="210" stroke="white" strokeOpacity="0.05" />
                        <circle cx="280" cy="280" r="270" stroke="white" strokeOpacity="0.04" />
                    </svg>
                </div>

                <div className="group/brand relative flex items-center gap-3">
                    <Logo className="h-10 w-10" />
                    <span className="font-display text-xl font-bold">School Management</span>
                </div>

                <div className="relative">
                    <p className="max-w-md font-display text-[2.9rem] font-bold leading-[1.04] tracking-tight">
                        See where every student stands.
                    </p>
                    <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
                        Teachers enter marks, admins review them, and students see their results once an exam is published.
                    </p>
                </div>

                <div className="relative [@media(max-height:780px)]:hidden">
                    <AuthDemo />
                </div>
            </aside>
        </div>
    );
}
