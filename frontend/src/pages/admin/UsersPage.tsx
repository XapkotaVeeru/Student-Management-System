import { useState } from "react";
import { ActiveFilter } from "../../components/ActiveFilter";
import { useAuth } from "../../auth/AuthContext";
import { formatDate } from "../../lib/format";
import { usePaged, useSearchPaging } from "../../lib/hooks";
import type { Role, StudentDto, UserDto } from "../../lib/types";
import type { Column } from "../../ui/DataTable";
import { FilterBar, PagedTable, SearchBox } from "../../ui/DataTable";
import { SelectField } from "../../ui/forms";
import { ActiveBadge, Badge, Button, Card, PageHeader } from "../../ui/primitives";
import type { BadgeTone } from "../../ui/primitives";
import { CreateUserModal } from "./CreateUserModal";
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

    const query = usePaged<UserDto>("/user", {
        role,
        isActive: status,
        search: debouncedSearch.trim(),
        page,
        pageSize: PAGE_SIZE,
    });

    // A registered student is an inactive Student user WITHOUT a student profile yet.
    // A student who was deactivated later is also inactive but has a profile, so compare with the inactive students.
    const inactiveStudentUsers = usePaged<UserDto>("/user", { role: "Student", isActive: false, pageSize: 1 });
    const inactiveStudents = usePaged<StudentDto>("/student", { isActive: false, pageSize: 100 });

    const deactivatedEmails = new Set((inactiveStudents.data?.items ?? []).map((student) => student.email.toLowerCase()));

    const pendingCount =
        inactiveStudentUsers.data && inactiveStudents.data
            ? Math.max(0, inactiveStudentUsers.data.totalCount - inactiveStudents.data.totalCount)
            : 0;

    function isPendingApproval(user: UserDto): boolean {
        return user.userRole === "Student" && !user.isActive && !deactivatedEmails.has(user.email.toLowerCase());
    }

    function showPending() {
        setRole("Student");
        setStatus("false");
        setSearch("");
    }

    const viewingPending = role === "Student" && status === "false";

    const columns: Column<UserDto>[] = [
        {
            header: "User",
            cell: (user) => (
                <span className="font-medium text-slate-900">
                    {user.username}
                    {user.id === me?.id && <span className="ml-2 text-xs font-normal text-slate-500">(you)</span>}
                </span>
            ),
        },
        { header: "Email", cell: (user) => user.email },
        { header: "Role", cell: (user) => <Badge tone={ROLE_TONE[user.userRole]}>{user.userRole}</Badge> },
        {
            header: "Status",
            cell: (user) =>
                isPendingApproval(user) ? <Badge tone="amber">Awaiting approval</Badge> : <ActiveBadge active={user.isActive} />,
        },
        { header: "Created", cell: (user) => formatDate(user.createdAt) },
        {
            header: "Actions",
            className: "text-right",
            cell: (user) => (
                <UserRowActions user={user} isSelf={user.id === me?.id} isPendingApproval={isPendingApproval(user)} />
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
                <Card className="mb-4 border-amber-200 bg-amber-50">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <p className="text-sm text-amber-900">
                            {pendingCount === 1
                                ? "1 student registration is waiting for approval."
                                : `${pendingCount} student registrations are waiting for approval.`}
                        </p>
                        <Button size="sm" onClick={showPending}>
                            Review registrations
                        </Button>
                    </div>
                </Card>
            )}

            <FilterBar>
                <SearchBox value={search} onChange={setSearch} placeholder="Search username or email..." />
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
            />

            {createOpen && <CreateUserModal onClose={() => setCreateOpen(false)} />}
        </>
    );
}
