import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Crest } from "../ui/primitives";
import { cn } from "../ui/cn";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { NAV } from "./navigation";

export function AppShell() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);

    if (!user) return null;

    const items = NAV[user.role];

    async function handleLogout() {
        await logout();
        navigate("/login", { replace: true });
    }

    const sidebar = (
        <nav className="chalkboard flex h-full flex-col text-white/80" aria-label="Main">
            <div className="flex items-center gap-3 px-5 pb-6 pt-6 text-white">
                <Crest className="h-9 w-9 shrink-0" />
                <span className="font-display text-xl leading-tight">School Management</span>
            </div>

            <div className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
                {items.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }: { isActive: boolean }) =>
                            cn(
                                "block rounded-md px-3 py-2 text-sm transition-colors",
                                isActive
                                    ? "bg-highlight font-semibold text-board"
                                    : "hover:bg-white/10 hover:text-white",
                            )
                        }
                    >
                        {item.label}
                    </NavLink>
                ))}
            </div>

            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-highlight font-display text-lg text-board"
                    >
                        {user.username.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 leading-tight">
                        <p className="truncate text-sm font-medium text-white">{user.username}</p>
                        <p className="text-xs text-white/60">{user.role}</p>
                    </div>
                </div>
                <div className="mt-3 flex gap-2 text-xs">
                    <button
                        type="button"
                        onClick={() => setPasswordOpen(true)}
                        className="rounded-md border border-white/20 px-2.5 py-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        Change password
                    </button>
                    <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="rounded-md px-2.5 py-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        Log out
                    </button>
                </div>
            </div>
        </nav>
    );

    return (
        <div className="flex h-full">
            <aside className="hidden w-64 shrink-0 lg:block">{sidebar}</aside>

            {menuOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-board/60" onClick={() => setMenuOpen(false)} />
                    <div className="relative h-full w-72 max-w-[85vw]">{sidebar}</div>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
                    <button
                        type="button"
                        className="rounded p-1.5 text-slate-700 hover:bg-slate-100"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open menu"
                    >
                        ☰
                    </button>
                    <span className="font-display text-lg text-board">School Management</span>
                </header>

                <main className="flex-1 overflow-y-auto p-4 sm:p-8">
                    {/* The red margin line of an exercise book, on wide screens */}
                    <div className="mx-auto max-w-6xl lg:border-l lg:border-pen/25 lg:pl-8">
                        <Outlet />
                    </div>
                </main>
            </div>

            <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
        </div>
    );
}