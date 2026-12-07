import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadingBlock } from "../ui/primitives";
import type { Role } from "../lib/types";
import { useAuth } from "./AuthContext";
import { homePathFor } from "./roles";

function FullPageLoading() {
    return (
        <div className="flex h-full items-center justify-center">
            <LoadingBlock label="Loading..." />
        </div>
    );
}

// "/" sends people to the right place.
export function HomeRedirect() {
    const { status, user } = useAuth();

    if (status === "loading") return <FullPageLoading />;
    if (!user) return <Navigate to="/login" replace />;

    return <Navigate to={homePathFor(user.role)} replace />;
}

// Only logged-in users with the given role get through.
export function RequireRole({ role }: { role: Role }) {
    const { status, user } = useAuth();
    const location = useLocation();

    if (status === "loading") return <FullPageLoading />;
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    if (user.role !== role) return <Navigate to={homePathFor(user.role)} replace />;

    return <Outlet />;
}

// Login and register pages: logged-in users are sent to their own area instead.
export function GuestOnly() {
    const { status, user } = useAuth();

    if (status === "loading") return <FullPageLoading />;
    if (user) return <Navigate to={homePathFor(user.role)} replace />;

    return <Outlet />;
}