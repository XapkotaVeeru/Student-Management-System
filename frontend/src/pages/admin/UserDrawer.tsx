import { DetailGrid } from "../../components/DetailGrid";
import { UserRowActions } from "./UserRowActions";
import { userFullName } from "../../components/UserIdentity";
import { formatDateTime } from "../../lib/format";
import type { UserDto } from "../../lib/types";
import { Drawer } from "../../ui/Drawer";
import { ActiveBadge, Avatar, Badge } from "../../ui/primitives";
import type { BadgeTone } from "../../ui/primitives";

const ROLE_TONE: Record<UserDto["userRole"], BadgeTone> = {
    Admin: "indigo",
    Teacher: "blue",
    Student: "gray",
};

interface UserDrawerProps {
    user: UserDto | null;
    isSelf: boolean;
    onClose: () => void;
}

// Everything about one account, with the same actions as the list row.
export function UserDrawer({ user, isSelf, onClose }: UserDrawerProps) {
    const name = user ? userFullName(user) : "";

    return (
        <Drawer
            open={user !== null}
            title="User details"
            onClose={onClose}
            footer={
                user && <UserRowActions user={user} isSelf={isSelf} isPendingApproval={user.isPendingApproval === true} />
            }
        >
            {user && (
                <>
                    <div className="mb-6 flex items-center gap-4">
                        <Avatar name={name || user.username} size={64} />
                        <div className="min-w-0">
                            <p className="truncate font-display text-xl font-bold text-slate-900">{name || user.username}</p>
                            {name && <p className="truncate text-sm text-slate-500">{user.username}</p>}
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                <Badge tone={ROLE_TONE[user.userRole]}>{user.userRole}</Badge>
                                {user.isPendingApproval ? (
                                    <Badge tone="amber">Awaiting approval</Badge>
                                ) : (
                                    <ActiveBadge active={user.isActive} />
                                )}
                            </div>
                        </div>
                    </div>

                    <DetailGrid
                        items={[
                            { label: "Name", value: name || "Not set" },
                            { label: "Username", value: user.username },
                            { label: "Email", value: user.email },
                            { label: "Role", value: user.userRole },
                            { label: "Created", value: formatDateTime(user.createdAt) },
                            { label: "Last updated", value: formatDateTime(user.updatedAt) },
                        ]}
                    />
                </>
            )}
        </Drawer>
    );
}
