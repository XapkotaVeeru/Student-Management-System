import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
    Award,
    Bell,
    BookOpen,
    ChevronRight,
    CircleDot,
    ClipboardCheck,
    ClipboardList,
    GraduationCap,
    KeyRound,
    LayoutDashboard,
    LogOut,
    Megaphone,
    Menu,
    Monitor,
    Moon,
    PanelLeftClose,
    PanelLeftOpen,
    PenLine,
    Presentation,
    RotateCcw,
    School,
    Search,
    Settings2,
    Sun,
    TrendingUp,
    UserRound,
    Users,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { homePathFor } from "../auth/roles";
import { CommandPalette } from "../ui/CommandPalette";
import type { Command } from "../ui/CommandPalette";
import { Avatar, Kbd, Logo } from "../ui/primitives";
import { useTheme } from "../ui/theme";
import type { ThemeChoice } from "../ui/theme";
import { cn } from "../ui/cn";
import { useDismiss } from "../ui/useDismiss";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { NAV } from "./navigation";
import { useAttention } from "./useAttention";

// One icon per menu label (navigation.ts stays free of UI code).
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
    Notices: <Megaphone />,
};

function iconFor(label: string): ReactNode {
    return ICONS[label] ?? <CircleDot />;
}

const COLLAPSE_KEY = "sms-sidebar-collapsed";

function readCollapsed(): boolean {
    try {
        return localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
        return false;
    }
}

const isMac = typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform);
const SHORTCUT = isMac ? "\u2318 K" : "Ctrl K";

// ---- Sidebar -------------------------------------------------------------------------

interface SidebarProps {
    variant: "desktop" | "mobile";
    collapsed: boolean;
    onToggleCollapsed: () => void;
    onNavigate: () => void;
    onLogout: () => void;
}

function Sidebar({ variant, collapsed, onToggleCollapsed, onNavigate, onLogout }: SidebarProps) {
    const { user } = useAuth();
    if (!user) return null;

    const items = NAV[user.role];
    const rail = variant === "desktop" && collapsed;

    return (
        <nav
            className="flex h-full flex-col overflow-hidden rounded-sheet bg-ink text-white shadow-[0_0_0_1px_rgb(255_255_255/0.04),0_20px_40px_-20px_rgb(13_18_48/0.6)]"
            aria-label="Main"
        >
            <Link
                to={homePathFor(user.role)}
                onClick={onNavigate}
                aria-label="School Management home"
                className={cn("group/brand flex items-center gap-3 pb-4 pt-5", rail ? "justify-center px-0" : "px-5")}
            >
                <Logo className="h-9 w-9 shrink-0" />
                {!rail && <span className="font-display text-lg font-bold leading-tight">School Management</span>}
            </Link>

            <div className={cn("flex-1 overflow-y-auto pb-3", rail ? "px-2.5" : "px-3")}>
                {items.map((item, index) => (
                    <Fragment key={item.to}>
                        {item.group &&
                            (rail ? (
                                index > 0 && <div aria-hidden="true" className="mx-2 my-3 h-px bg-white/10" />
                            ) : (
                                <p className={cn("px-3 pb-1.5 text-xs font-semibold text-white/40", index === 0 ? "pt-1" : "pt-5")}>
                                    {item.group}
                                </p>
                            ))}
                        <NavLink
                            to={item.to}
                            end={item.end}
                            onClick={onNavigate}
                            title={rail ? item.label : undefined}
                            aria-label={rail ? item.label : undefined}
                            className={cn(
                                "group relative mb-0.5 flex items-center rounded-control text-sm font-medium transition-colors hover:bg-white/[0.06]",
                                rail ? "h-10 justify-center" : "gap-3 px-3 py-2.5",
                            )}
                        >
                            {({ isActive }: { isActive: boolean }) => (
                                <>
                                    {isActive && (
                                        <motion.span
                                            layoutId={`nav-active-${variant}`}
                                            className="absolute inset-0 rounded-control bg-white/[0.11] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
                                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                        >
                                            {!rail && <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-sun" />}
                                        </motion.span>
                                    )}
                                    <span
                                        className={cn(
                                            "relative [&>svg]:h-[18px] [&>svg]:w-[18px]",
                                            isActive ? "text-sun" : "text-white/50 group-hover:text-white/90",
                                        )}
                                    >
                                        {iconFor(item.label)}
                                    </span>
                                    {!rail && (
                                        <span
                                            className={cn(
                                                "relative truncate transition-colors",
                                                isActive ? "font-semibold text-white" : "text-white/70 group-hover:text-white",
                                            )}
                                        >
                                            {item.label}
                                        </span>
                                    )}
                                </>
                            )}
                        </NavLink>
                    </Fragment>
                ))}
            </div>

            <div className={cn("m-3 rounded-xl bg-white/[0.06]", rail ? "p-2" : "p-2.5")}>
                <div className={cn("flex items-center", rail ? "flex-col gap-2" : "gap-2.5")}>
                    <Avatar name={user.username} size={36} />
                    {!rail && (
                        <div className="min-w-0 flex-1 leading-tight">
                            <p className="truncate text-sm font-semibold">{user.username}</p>
                            <p className="text-xs text-white/50">{user.role}</p>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={onLogout}
                        title="Log out"
                        aria-label="Log out"
                        className="rounded-lg p-2 text-white/55 transition-colors hover:bg-tomato hover:text-white"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {variant === "desktop" && (
                <button
                    type="button"
                    onClick={onToggleCollapsed}
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className={cn(
                        "mx-3 mb-3 flex items-center gap-2.5 rounded-control px-3 py-2 text-xs font-medium text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white/90",
                        rail && "justify-center px-0",
                    )}
                >
                    {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                    {!rail && "Collapse"}
                </button>
            )}
        </nav>
    );
}

// ---- Top bar pieces ------------------------------------------------------------------

function Breadcrumbs() {
    const { user } = useAuth();
    const location = useLocation();
    if (!user) return null;

    const current = NAV[user.role].find((item) => item.to === location.pathname);

    return (
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm md:flex">
            <Link to={homePathFor(user.role)} className="font-medium text-slate-500 transition-colors hover:text-slate-900">
                {user.role}
            </Link>
            {current && (
                <>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
                    <span aria-current="page" className="truncate font-semibold text-slate-900">
                        {current.label}
                    </span>
                </>
            )}
        </nav>
    );
}

function ThemeToggle() {
    const { resolved, toggle } = useTheme();
    const dark = resolved === "dark";

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            title={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="relative flex h-10 w-10 items-center justify-center rounded-control text-slate-500 transition-colors hover:bg-surface hover:text-slate-900"
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={dark ? "moon" : "sun"}
                    initial={{ rotate: -70, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 70, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.18 }}
                    className="flex"
                >
                    {dark ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
                </motion.span>
            </AnimatePresence>
        </button>
    );
}

const POPOVER_MOTION = {
    initial: { opacity: 0, y: -6, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -4, scale: 0.98 },
    transition: { duration: 0.14, ease: "easeOut" as const },
};

function NotificationsMenu() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const close = useCallback(() => setOpen(false), []);
    useDismiss(ref, open, close);

    const { items, total } = useAttention(user?.role);

    // Students have nothing to act on here.
    if (!user || user.role === "Student") return null;

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                aria-label={total > 0 ? `${total} things need your attention` : "Nothing needs your attention"}
                aria-expanded={open}
                className="relative flex h-10 w-10 items-center justify-center rounded-control text-slate-500 transition-colors hover:bg-surface hover:text-slate-900"
            >
                <Bell className="h-[18px] w-[18px]" />
                {total > 0 && (
                    <span className="tnum absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sun px-1 text-[10px] font-bold leading-none text-ink">
                        {total > 99 ? "99+" : total}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        {...POPOVER_MOTION}
                        className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-card border border-slate-200/80 bg-surface-raised shadow-pop"
                    >
                        <p className="border-b border-slate-200/70 px-4 py-3 font-display text-sm font-semibold text-slate-900">
                            Needs your attention
                        </p>
                        {items.length === 0 ? (
                            <div className="px-4 py-8 text-center">
                                <span className="tone-green mx-auto flex h-10 w-10 items-center justify-center rounded-full">
                                    <ClipboardCheck className="h-5 w-5" />
                                </span>
                                <p className="mt-3 text-sm font-semibold text-slate-900">You are all caught up</p>
                                <p className="mt-0.5 text-xs text-slate-500">New work shows up here.</p>
                            </div>
                        ) : (
                            <ul className="p-1.5">
                                {items.map((item) => (
                                    <li key={item.label}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                close();
                                                navigate(item.to);
                                            }}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
                                        >
                                            <span className="tnum flex h-8 min-w-8 items-center justify-center rounded-full bg-sun/25 px-2 text-sm font-bold text-[#7a5200] dark:text-sun">
                                                {item.count}
                                            </span>
                                            <span className="flex-1 text-sm font-medium text-slate-800">{item.label}</span>
                                            <ChevronRight className="h-4 w-4 text-slate-300" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

const THEME_CHOICES: Array<{ value: ThemeChoice; label: string; icon: ReactNode }> = [
    { value: "light", label: "Light", icon: <Sun className="h-3.5 w-3.5" /> },
    { value: "dark", label: "Dark", icon: <Moon className="h-3.5 w-3.5" /> },
    { value: "system", label: "System", icon: <Monitor className="h-3.5 w-3.5" /> },
];

function AccountMenu({ onChangePassword, onLogout }: { onChangePassword: () => void; onLogout: () => void }) {
    const { user } = useAuth();
    const { choice, setChoice } = useTheme();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const close = useCallback(() => setOpen(false), []);
    useDismiss(ref, open, close);

    if (!user) return null;

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                aria-label="Account menu"
                aria-expanded={open}
                className="flex items-center gap-2 rounded-full p-0.5 pr-2 transition-colors hover:bg-surface"
            >
                <Avatar name={user.username} size={36} />
                <span className="hidden text-left leading-tight sm:block">
                    <span className="block max-w-28 truncate text-sm font-semibold text-slate-900">{user.username}</span>
                    <span className="block text-xs text-slate-500">{user.role}</span>
                </span>
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        {...POPOVER_MOTION}
                        className="absolute right-0 top-12 z-40 w-72 overflow-hidden rounded-card border border-slate-200/80 bg-surface-raised shadow-pop"
                    >
                        <div className="flex items-center gap-3 border-b border-slate-200/70 px-4 py-4">
                            <Avatar name={user.username} size={42} />
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900">{user.username}</p>
                                <p className="text-xs text-slate-500">{user.role} account</p>
                            </div>
                        </div>

                        <div className="p-1.5">
                            <button
                                type="button"
                                onClick={() => {
                                    close();
                                    onChangePassword();
                                }}
                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                            >
                                <KeyRound className="h-4 w-4 text-slate-400" />
                                Change password
                            </button>
                        </div>

                        <div className="border-t border-slate-200/70 px-4 py-3">
                            <p className="mb-2 text-xs font-medium text-slate-500">Appearance</p>
                            <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                                {THEME_CHOICES.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={choice === option.value}
                                        onClick={() => setChoice(option.value)}
                                        className={cn(
                                            "flex items-center justify-center gap-1.5 rounded-[9px] py-1.5 text-xs font-semibold transition-all",
                                            choice === option.value
                                                ? "bg-surface text-slate-900 shadow-[0_1px_3px_0_rgb(15_20_50/0.14)]"
                                                : "text-slate-500 hover:text-slate-800",
                                        )}
                                    >
                                        {option.icon}
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-slate-200/70 p-1.5">
                            <button
                                type="button"
                                onClick={() => {
                                    close();
                                    onLogout();
                                }}
                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                            >
                                <LogOut className="h-4 w-4" />
                                Log out
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ---- Shell ---------------------------------------------------------------------------

export function AppShell() {
    const { user, logout } = useAuth();
    const { resolved, toggle: toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(readCollapsed);
    const mainRef = useRef<HTMLElement>(null);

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

    // A new page starts at the top.
    useEffect(() => {
        mainRef.current?.scrollTo({ top: 0 });
    }, [location.pathname]);

    const toggleCollapsed = useCallback(() => {
        setCollapsed((current) => {
            const next = !current;
            try {
                localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
            } catch {
                // Not saving is fine.
            }
            return next;
        });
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
                id: "toggle-theme",
                label: resolved === "dark" ? "Switch to light theme" : "Switch to dark theme",
                group: "Preferences",
                icon: resolved === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />,
                run: toggleTheme,
            },
            {
                id: "toggle-sidebar",
                label: collapsed ? "Expand sidebar" : "Collapse sidebar",
                group: "Preferences",
                icon: collapsed ? <PanelLeftOpen className="h-[18px] w-[18px]" /> : <PanelLeftClose className="h-[18px] w-[18px]" />,
                run: toggleCollapsed,
            },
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
    }, [user, navigate, resolved, toggleTheme, collapsed, toggleCollapsed]);

    if (!user) return null;

    const sidebarProps = {
        onToggleCollapsed: toggleCollapsed,
        onNavigate: () => setMenuOpen(false),
        onLogout: () => void handleLogout(),
    };

    return (
        <div className="flex h-full">
            <motion.aside
                className="hidden shrink-0 p-3 pr-0 lg:block"
                initial={false}
                animate={{ width: collapsed ? 88 : 276 }}
                transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
                <Sidebar variant="desktop" collapsed={collapsed} {...sidebarProps} />
            </motion.aside>

            <AnimatePresence>
                {menuOpen && (
                    <div className="fixed inset-0 z-40 lg:hidden">
                        <motion.div
                            className="absolute inset-0 bg-[var(--scrim)]"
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
                            <Sidebar variant="mobile" collapsed={false} {...sidebarProps} />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center gap-2 px-4 pb-1 pt-4 sm:px-8">
                    <button
                        type="button"
                        className="rounded-control p-2 text-slate-700 hover:bg-surface lg:hidden"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <Breadcrumbs />

                    <button
                        type="button"
                        onClick={() => setPaletteOpen(true)}
                        aria-label="Search pages and actions"
                        className="group ml-auto flex h-10 w-10 shrink-0 items-center justify-center gap-3 rounded-control border border-slate-200 bg-surface text-left text-sm text-slate-500 shadow-[0_1px_2px_0_rgb(15_20_50/0.04)] transition-colors hover:border-slate-300 sm:w-full sm:max-w-72 sm:justify-start sm:px-3.5"
                    >
                        <Search className="h-4 w-4 text-slate-400" />
                        <span className="hidden flex-1 truncate sm:block">Search pages and actions</span>
                        <Kbd className="hidden sm:inline-flex">{SHORTCUT}</Kbd>
                    </button>

                    <div className="flex items-center gap-0.5">
                        <ThemeToggle />
                        <NotificationsMenu />
                    </div>
                    <AccountMenu onChangePassword={() => setPasswordOpen(true)} onLogout={() => void handleLogout()} />
                </header>

                <main ref={mainRef} className="flex-1 overflow-y-auto px-4 pb-12 pt-6 sm:px-8">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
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