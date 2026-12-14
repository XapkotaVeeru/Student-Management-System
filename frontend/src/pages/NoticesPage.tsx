import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { classOptions, useActiveClasses } from "../components/classLookups";
import { ClassName } from "../components/ClassName";
import { DeleteButton } from "../components/DeleteButton";
import { FormError } from "../components/FormError";
import { api } from "../lib/api";
import { formatDateTime } from "../lib/format";
import { useApiMutation, usePaged } from "../lib/hooks";
import type { NoticeDto } from "../lib/types";
import { Pagination } from "../ui/DataTable";
import { FormGrid, SelectField, TextAreaField, TextField } from "../ui/forms";
import { Modal } from "../ui/Modal";
import { Button, Card, EmptyState, PageHeader, Spinner } from "../ui/primitives";

const PAGE_SIZE = 10;

export function NoticesPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === "Admin";
    const [page, setPage] = useState(1);
    const [formOpen, setFormOpen] = useState(false);

    const query = usePaged<NoticeDto>("/notice", { page, pageSize: PAGE_SIZE });
    const data = query.data;

    return (
        <>
            <PageHeader
                title="Notices"
                subtitle="News and announcements from the school."
                actions={isAdmin && <Button onClick={() => setFormOpen(true)}>Post notice</Button>}
            />

            {query.isPending && <Spinner />}
            <FormError message={query.error?.message} />
            {data?.items.length === 0 && <EmptyState title="No notices yet" />}

            <div className="space-y-4">
                {data?.items.map((notice) => (
                    <Card key={notice.id} className="p-5">
                        <div className="flex items-start justify-between gap-3">
                            <h2 className="text-lg text-slate-900">{notice.title}</h2>
                            {isAdmin && (
                                <DeleteButton
                                    path="/notice"
                                    id={notice.id}
                                    noun="notice"
                                    name={notice.title}
                                    invalidate={["/notice"]}
                                    label="Delete"
                                />
                            )}
                        </div>
                        <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{notice.message}</p>
                        <p className="mt-3 text-xs text-slate-500">
                            {formatDateTime(notice.createdAt)} ·{" "}
                            {notice.audience} ·{" "}
                            {notice.schoolClassId === null ? (
                                "All classes"
                            ) : isAdmin ? (
                                <ClassName id={notice.schoolClassId} />
                            ) : (
                                "Class notice"
                            )}
                        </p>
                    </Card>
                ))}
            </div>

            {data && data.totalPages > 1 && (
                <Pagination
                    page={data.page}
                    totalPages={data.totalPages}
                    totalCount={data.totalCount}
                    pageSize={data.pageSize}
                    onPage={setPage}
                />
            )}

            {formOpen && <NoticeFormModal onClose={() => setFormOpen(false)} />}
        </>
    );
}

interface NoticeVars {
    title: string;
    message: string;
    schoolClassId: number | null;
    audience: string;
}

function NoticeFormModal({ onClose }: { onClose: () => void }) {
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [audience, setAudience] = useState("Everyone");
    const [classId, setClassId] = useState("all");
    const classes = useActiveClasses();

    const mutation = useApiMutation<NoticeVars, unknown>(
        (vars) => api.post<unknown>("/notice", vars),
        { success: "Notice posted", invalidate: ["/notice"], onDone: onClose },
    );

    const valid =
        title.trim() !== "" && title.length <= 150 &&
        message.trim() !== "" && message.length <= 2000;

    return (
        <Modal
            open
            title="Post notice"
            onClose={onClose}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button
                        loading={mutation.isPending}
                        disabled={!valid}
                        onClick={() =>
                            mutation.mutate({
                                title: title.trim(),
                                message: message.trim(),
                                schoolClassId: classId === "all" ? null : Number(classId),
                                audience,
                            })
                        }
                    >
                        Post
                    </Button>
                </>
            }
        >
            <FormGrid>
                <TextField label="Title" required value={title} onChange={setTitle}
                           hint="Up to 150 characters" />
                <SelectField label="Who can see it" value={audience} onChange={setAudience}
                             options={[
                                 { value: "Everyone", label: "Everyone" },
                                 { value: "Students", label: "Students only" },
                                 { value: "Teachers", label: "Teachers only" },
                             ]} />
                <SelectField label="Class" value={classId} onChange={setClassId}
                             options={[
                                 { value: "all", label: "All classes" },
                                 ...classOptions(classes.data?.items ?? []),
                             ]} />
                <TextAreaField label="Message" required rows={5} value={message}
                               onChange={setMessage} hint="Up to 2000 characters" />
            </FormGrid>
            <FormError message={mutation.error?.message} />
        </Modal>
    );
}