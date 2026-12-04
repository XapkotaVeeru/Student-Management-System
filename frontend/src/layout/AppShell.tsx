import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Badge, Button } from "../ui/primitives";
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
        <nav className="flex h-full flex-col bg-slate-900 text-slate-200">
            <div className="px-5 py-5 text-lg font-semibold text-white">School Management</div>
            <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
                {items.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }: { isActive: boolean }) =>
                            cn(
                                "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                                isActive ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white",
                            )
                        }
                    >
                        {item.label}
                    </NavLink>
                ))}
            </div>
        </nav>
    );

    return (
        <div className="flex h-full">
            <aside className="hidden w-60 shrink-0 lg:block">{sidebar}</aside>

            {menuOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMenuOpen(false)} />
                    <div className="relative h-full w-64">{sidebar}</div>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
                    <button
                        type="button"
                        className="rounded p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open menu"
                    >
                        ☰
                    </button>
                    <div className="flex-1" />
                    <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium text-slate-700">{user.username}</span>
                        <Badge tone="indigo">{user.role}</Badge>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setPasswordOpen(true)}>
                        Change password
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
                        Log out
                    </Button>
                </header>

                <main className="flex-1 overflow-y-auto p-4 sm:p-6">
                    <div className="mx-auto max-w-6xl">
                        <Outlet />
                    </div>
                </main>
            </div>

            <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
        </div>
    );
}