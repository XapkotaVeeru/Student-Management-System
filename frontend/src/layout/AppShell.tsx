import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
    Award,
    BookOpen,
    CircleDot,
    ClipboardCheck,
    ClipboardList,
    GraduationCap,
    KeyRound,
    LayoutDashboard,
    LogOut,
    Menu,
    PenLine,
    Presentation,
    RotateCcw,
    School,
    Search,
    Settings2,
    TrendingUp,
    UserRound,
    Users,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { CommandPalette } from "../ui/CommandPalette";
import type { Command } from "../ui/CommandPalette";
import { Logo } from "../ui/primitives";
import { cn } from "../ui/cn";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { NAV } from "./navigation";

// One icon per menu label (navigation.ts stays unchanged).
const ICONS: Record<string, ReactNode> = {
    Dashboard: <LayoutDashboard />,
    "My profile": <UserRound />,
    Profile: <UserRound />,
    Users: <Users />,
    Students: <GraduationCap />,
    "Class students": <Users />,
    Teachers: <Presentation />,
    Classes: <School />,
    Subjects: <BookOpen />,
    "My subjects": <BookOpen />,
    "Academic setup": <Settings2 />,
    Exams: <ClipboardList />,
    "Marks review": <ClipboardCheck />,
    "Enter marks": <PenLine />,
    "My marks": <ClipboardCheck />,
    "Re-exams": <RotateCcw />,
    "Re-exam applications": <RotateCcw />,
    Promotions: <TrendingUp />,
    Results: <Award />,
};

function iconFor(label: string): ReactNode {
    return ICONS[label] ?? <CircleDot />;
}

interface SidebarProps {
    variant: "desktop" | "mobile";
    onNavigate: () => void;
    onChangePassword: () => void;
    onLogout: () => void;
}

function Sidebar({ variant, onNavigate, onChangePassword, onLogout }: SidebarProps) {
    const { user } = useAuth();
    if (!user) return null;

    const items = NAV[user.role];

    return (
        <nav className="flex h-full flex-col rounded-3xl bg-ink text-white" aria-label="Main">
            <div className="flex items-center gap-3 px-5 pb-5 pt-6">
                <Logo className="h-10 w-10 shrink-0" />
                <span className="font-display text-xl font-bold leading-tight">School Management</span>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">
                {items.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={onNavigate}
                        className="group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/5"
                    >
                        {({ isActive }: { isActive: boolean }) => (
                            <>
                                {isActive && (
                                    <motion.span
                                        layoutId={`nav-pill-${variant}`}
                                        className="absolute inset-0 rounded-xl bg-sun"
                                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                    />
                                )}
                                <span
                                    className={cn(
                                        "relative [&>svg]:h-[18px] [&>svg]:w-[18px]",
                                        isActive ? "text-ink" : "text-white/50 group-hover:text-white",
                                    )}
                                >
                                    {iconFor(item.label)}
                                </span>
                                <span
                                    className={cn(
                                        "relative transition-transform group-hover:translate-x-0.5",
                                        isActive ? "font-semibold text-ink" : "text-white/75 group-hover:text-white",
                                    )}
                                >
                                    {item.label}
                                </span>
                            </>
                        )}
                    </NavLink>
                ))}
            </div>

            <div className="m-3 rounded-2xl bg-white/5 p-3">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tomato font-display text-lg font-bold text-white"
                    >
                        {user.username.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1 leading-tight">
                        <p className="truncate text-sm font-semibold">{user.username}</p>
                        <p className="text-xs text-white/55">{user.role}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onChangePassword}
                        title="Change password"
                        aria-label="Change password"
                        className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <KeyRound className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={onLogout}
                        title="Log out"
                        aria-label="Log out"
                        className="rounded-lg p-2 text-white/60 transition-colors hover:bg-tomato hover:text-white"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </nav>
    );
}

export function AppShell() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);

    // Ctrl+K or Cmd+K opens the command palette from anywhere.
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setPaletteOpen((current) => !current);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    async function handleLogout() {
        await logout();
        navigate("/login", { replace: true });
    }

    const commands = useMemo<Command[]>(() => {
        if (!user) return [];

        const pages: Command[] = NAV[user.role].map((item) => ({
            id: item.to,
            label: item.label,
            group: "Go to",
            icon: iconFor(item.label),
            run: () => navigate(item.to),
        }));

        return [
            ...pages,
            {
                id: "change-password",
                label: "Change password",
                group: "Account",
                icon: <KeyRound className="h-[18px] w-[18px]" />,
                run: () => setPasswordOpen(true),
            },
            {
                id: "log-out",
                label: "Log out",
                group: "Account",
                icon: <LogOut className="h-[18px] w-[18px]" />,
                run: () => void handleLogout(),
            },
        ];
        // handleLogout only uses stable functions.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, navigate]);

    if (!user) return null;

    const sidebarProps = {
        onNavigate: () => setMenuOpen(false),
        onChangePassword: () => {
            setMenuOpen(false);
            setPasswordOpen(true);
        },
        onLogout: () => void handleLogout(),
    };

    return (
        <div className="flex h-full">
            <aside className="hidden w-72 shrink-0 p-3 lg:block">
                <Sidebar variant="desktop" {...sidebarProps} />
            </aside>

            <AnimatePresence>
                {menuOpen && (
                    <div className="fixed inset-0 z-40 lg:hidden">
                        <motion.div
                            className="absolute inset-0 bg-ink/50"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMenuOpen(false)}
                        />
                        <motion.div
                            className="relative h-full w-72 max-w-[85vw] p-3"
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", stiffness: 380, damping: 36 }}
                        >
                            <Sidebar variant="mobile" {...sidebarProps} />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center gap-3 px-4 pb-1 pt-4 sm:px-8">
                    <button
                        type="button"
                        className="rounded-xl p-2 text-slate-700 hover:bg-white lg:hidden"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <button
                        type="button"
                        onClick={() => setPaletteOpen(true)}
                        className="group ml-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-left text-sm text-slate-500 transition-colors hover:border-ink"
                    >
                        <Search className="h-4 w-4" />
                        <span className="flex-1">Jump to a page or action</span>
                        <kbd className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600 sm:block">
                            Ctrl K
                        </kbd>
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-8">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="mx-auto max-w-6xl"
                    >
                        <Outlet />
                    </motion.div>
                </main>
            </div>

            <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
            <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
        </div>
    );
}