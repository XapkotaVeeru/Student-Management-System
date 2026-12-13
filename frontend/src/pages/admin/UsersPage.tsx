import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { ActiveFilter } from "../../components/ActiveFilter";
import { UserIdentity } from "../../components/UserIdentity";
import { useAuth } from "../../auth/AuthContext";
import { formatDate } from "../../lib/format";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { Role, UserDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { ActiveBadge, Badge, Button, PageHeader } from "../../ui/primitives";
import type { BadgeTone } from "../../ui/primitives";
import { CreateUserModal } from "./CreateUserModal";
import { UserDrawer } from "./UserDrawer";
import { UserRowActions } from "./UserRowActions";

const PAGE_SIZE = 20;

const ROLE_FILTER_OPTIONS = [
    { value: "Admin", label: "Admin" },
    { value: "Teacher", label: "Teacher" },
    { value: "Student", label: "Student" },
];

const ROLE_TONE: Record<Role, BadgeTone> = {
    Admin: "indigo",
    Teacher: "blue",
    Student: "gray",
};

export function UsersPage() {
    const { user: me } = useAuth();
    const { search, debouncedSearch, page, setPage, setSearch, resetPage } = useSearchPaging();
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");
    const [createOpen, setCreateOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [params, setParams] = useSearchParams();

    const query = usePaged<UserDto>("/user", {
        role,
        isActive: status,
        search: debouncedSearch.trim(),
        page,
        pageSize: PAGE_SIZE,
    });

    // The server marks a student registration that has not been approved yet.
    const pendingUsers = usePaged<UserDto>("/user", {
        role: "Student",
        isActive: false,
        pendingApproval: true,
        pageSize: 1,
    });

    const pendingCount = pendingUsers.data?.totalCount ?? 0;

    function isPendingApproval(user: UserDto): boolean {
        return user.isPendingApproval === true;
    }

    function showPending() {
        setRole("Student");
        setStatus("false");
        setSearch("");
    }

    const viewingPending = role === "Student" && status === "false";

    // Links like /admin/users?filter=pending (from the dashboard and the bell) open the registrations view.
    useEffect(() => {
        if (params.get("filter") !== "pending") return;
        setRole("Student");
        setStatus("false");
        setSearch("");
        setParams({}, { replace: true });
    }, [params, setParams, setSearch]);

    // The drawer reads the row from the loaded list, so it updates after an approval or a status change.
    const selected = query.data?.items.find((user) => user.id === selectedId) ?? null;

    const columns: Column<UserDto>[] = [
        {
            header: "User",
            cell: (user) => <UserIdentity user={user} suffix={user.id === me?.id ? "(you)" : undefined} />,
        },
        { header: "Email", cell: (user) => <span className="text-slate-600">{user.email}</span> },
        { header: "Role", cell: (user) => <Badge tone={ROLE_TONE[user.userRole]}>{user.userRole}</Badge> },
        {
            header: "Status",
            cell: (user) =>
                isPendingApproval(user) ? <Badge tone="amber">Awaiting approval</Badge> : <ActiveBadge active={user.isActive} />,
        },
        { header: "Created", cell: (user) => <span className="whitespace-nowrap">{formatDate(user.createdAt)}</span> },
        {
            header: "Actions",
            className: "text-right",
            cell: (user) => (
                // Clicks on the buttons must not also open the drawer.
                <div onClick={(event) => event.stopPropagation()}>
                <UserRowActions user={user} isSelf={user.id === me?.id} isPendingApproval={isPendingApproval(user)} />
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Users"
                subtitle="Accounts for administrators, teachers and students"
                actions={<Button onClick={() => setCreateOpen(true)}>Add user</Button>}
            />

            {pendingCount > 0 && !viewingPending && (
                <div className="tone-amber mb-4 flex flex-wrap items-center justify-between gap-3 rounded-card px-4 py-3">
                    <p className="flex items-center gap-2.5 text-sm font-semibold">
                        <TriangleAlert className="h-4 w-4 shrink-0" />
                        {pendingCount === 1
                            ? "1 student registration is waiting for approval."
                            : `${pendingCount} student registrations are waiting for approval.`}
                    </p>
                    <Button size="sm" onClick={showPending}>
                        Review registrations
                    </Button>
                </div>
            )}

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search name, username or email..." />
                <div className="w-40">
                    <SelectField
                        label="Role"
                        value={role}
                        onChange={(value) => {
                            setRole(value);
                            resetPage();
                        }}
                        options={ROLE_FILTER_OPTIONS}
                        placeholder="All roles"
                    />
                </div>
                <ActiveFilter
                    value={status}
                    onChange={(value) => {
                        setStatus(value);
                        resetPage();
                    }}
                />
            </FilterBar>

            <PagedTable
                query={query}
                columns={columns}
                rowKey={(user) => user.id}
                onPage={setPage}
                emptyTitle="No users found"
                emptyHint="Try a different search or filter."
                onRowClick={(user) => setSelectedId(user.id)}
            />

            <UserDrawer user={selected} isSelf={selected?.id === me?.id} onClose={() => setSelectedId(null)} />

            {createOpen && <CreateUserModal onClose={() => setCreateOpen(false)} />}
        </>
    );
}