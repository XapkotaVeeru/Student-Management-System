import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, RotateCcw as ResetIcon, X } from "lucide-react";
import { PASS_PERCENT } from "../lib/format";
import { cn } from "../ui/cn";
import { Avatar, Badge, ProgressRing, SubjectGlyph } from "../ui/primitives";

// A small, working preview of the three roles, shown beside the login form.
// Nothing here talks to the server: it only shows what each role does in the app.

type DemoRole = "student" | "teacher" | "admin";

const TABS: Array<{ id: DemoRole; label: string; line: string }> = [
    { id: "student", label: "Student", line: "See published results and apply for a re-exam." },
    { id: "teacher", label: "Teacher", line: "Enter marks for your classes. Try changing a number." },
    { id: "admin", label: "Admin", line: "Review what teachers submit. Try approving one." },
];

// ---- Student: a report card ----------------------------------------------------------

const REPORT = [
    { subject: "Mathematics", mark: 86 },
    { subject: "English", mark: 74 },
    { subject: "Physics", mark: 31 },
    { subject: "History", mark: 91 },
];

function StudentView() {
    const [hovered, setHovered] = useState<string | null>(null);

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <div>
                    <p className="font-display text-lg font-bold leading-tight text-slate-900">Term report</p>
                    <p className="text-xs text-slate-500">Class 9B</p>
                </div>
                <Badge tone="green">Published</Badge>
            </div>
            <ul className="space-y-0.5">
                {REPORT.map((row) => {
                    const failed = row.mark < PASS_PERCENT;
                    return (
                        <li
                            key={row.subject}
                            onMouseEnter={() => setHovered(row.subject)}
                            onMouseLeave={() => setHovered(null)}
                            className={cn(
                                "flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors",
                                hovered === row.subject && "bg-slate-50",
                            )}
                        >
                            <SubjectGlyph name={row.subject} size={28} />
                            <span className="flex-1 text-sm font-semibold text-slate-800">{row.subject}</span>
                            {failed && <Badge tone="red">Re-exam</Badge>}
                            <ProgressRing value={row.mark} size={38} stroke={4.5} failed={failed} label={row.mark} />
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

// ---- Teacher: enter marks ------------------------------------------------------------

const ROSTER = [
    { name: "Amara Okafor", mark: 82 },
    { name: "Liam Visser", mark: 64 },
    { name: "Noor Haddad", mark: 38 },
    { name: "Sofia Marin", mark: 91 },
];

function TeacherView() {
    const [marks, setMarks] = useState(ROSTER.map((row) => String(row.mark)));
    const [state, setState] = useState<"draft" | "sending" | "submitted">("draft");

    function edit(index: number, raw: string) {
        const digits = raw.replace(/[^\d]/g, "").slice(0, 3);
        const clamped = digits === "" ? "" : String(Math.min(100, Number(digits)));
        setMarks((current) => current.map((value, i) => (i === index ? clamped : value)));
        setState("draft");
    }

    function submit() {
        setState("sending");
        window.setTimeout(() => setState("submitted"), 650);
    }

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <div>
                    <p className="font-display text-lg font-bold leading-tight text-slate-900">Mathematics</p>
                    <p className="text-xs text-slate-500">Class 9B, Term 1 exam</p>
                </div>
                <Badge tone={state === "submitted" ? "blue" : "gray"}>{state === "submitted" ? "Submitted" : "Draft"}</Badge>
            </div>

            <ul className="space-y-0.5">
                {ROSTER.map((row, index) => {
                    const value = Number(marks[index] || 0);
                    const failed = value < PASS_PERCENT;
                    return (
                        <li key={row.name} className="flex items-center gap-3 rounded-xl px-2.5 py-1.5">
                            <Avatar name={row.name} size={28} />
                            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">{row.name}</span>
                            <label className="flex items-center gap-1 text-xs text-slate-500">
                                <span className="sr-only">Mark for {row.name}</span>
                                <input
                                    inputMode="numeric"
                                    value={marks[index]}
                                    onChange={(e) => edit(index, e.target.value)}
                                    className={cn(
                                        "tnum h-8 w-12 rounded-lg border bg-surface text-center text-sm font-bold outline-none transition-[border-color,box-shadow] focus:ring-4",
                                        failed
                                            ? "border-tomato/60 text-red-700 focus:border-tomato focus:ring-tomato/15"
                                            : "border-slate-200 text-slate-900 focus:border-indigo-500 focus:ring-indigo-500/15",
                                    )}
                                />
                                /100
                            </label>
                            <ProgressRing value={value} size={34} stroke={4} failed={failed} />
                        </li>
                    );
                })}
            </ul>

            <button
                type="button"
                onClick={submit}
                disabled={state !== "draft"}
                className={cn(
                    "mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-control text-sm font-semibold transition-all active:scale-[0.98]",
                    state === "submitted" ? "tone-green" : "bg-indigo-600 text-white hover:bg-indigo-500",
                )}
            >
                {state === "submitted" ? (
                    <>
                        <Check className="h-4 w-4" /> Sent to the administrator
                    </>
                ) : state === "sending" ? (
                    "Submitting..."
                ) : (
                    "Submit for review"
                )}
            </button>
        </div>
    );
}

// ---- Admin: review queue -------------------------------------------------------------

const QUEUE = [
    { id: 1, title: "Mathematics, Class 9B", detail: "28 marks from Ms. Okoye" },
    { id: 2, title: "Physics, Class 9B", detail: "27 marks from Mr. Bakker" },
    { id: 3, title: "English, Class 9A", detail: "30 marks from Ms. Rossi" },
];

function AdminView() {
    const [items, setItems] = useState(QUEUE);
    const [last, setLast] = useState<string | null>(null);

    function decide(id: number, verdict: "Approved" | "Rejected") {
        const item = items.find((entry) => entry.id === id);
        setItems((current) => current.filter((entry) => entry.id !== id));
        if (item) setLast(`${verdict}: ${item.title}`);
    }

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <div>
                    <p className="font-display text-lg font-bold leading-tight text-slate-900">Marks to review</p>
                    <p className="text-xs text-slate-500">Submitted by teachers</p>
                </div>
                {items.length > 0 ? (
                    <Badge tone="amber">{items.length} waiting</Badge>
                ) : (
                    <Badge tone="green">All reviewed</Badge>
                )}
            </div>

            <ul className="space-y-1.5">
                <AnimatePresence initial={false}>
                    {items.map((item) => (
                        <motion.li
                            key={item.id}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, x: 40, height: 0 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="overflow-hidden"
                        >
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 px-3 py-2.5">
                                <SubjectGlyph name={item.title} size={28} />
                                <div className="min-w-0 flex-1 leading-tight">
                                    <p className="truncate text-sm font-semibold text-slate-800">{item.title}</p>
                                    <p className="truncate text-xs text-slate-500">{item.detail}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => decide(item.id, "Approved")}
                                    aria-label={`Approve ${item.title}`}
                                    className="tone-green flex h-8 w-8 items-center justify-center rounded-lg transition-transform hover:scale-110 active:scale-95"
                                >
                                    <Check className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => decide(item.id, "Rejected")}
                                    aria-label={`Reject ${item.title}`}
                                    className="tone-red flex h-8 w-8 items-center justify-center rounded-lg transition-transform hover:scale-110 active:scale-95"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </motion.li>
                    ))}
                </AnimatePresence>
            </ul>

            {items.length === 0 && (
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-3">
                    <p className="text-sm text-slate-600">Nothing left to review.</p>
                    <button
                        type="button"
                        onClick={() => {
                            setItems(QUEUE);
                            setLast(null);
                        }}
                        className="flex items-center gap-1.5 text-xs font-semibold text-link hover:underline"
                    >
                        <ResetIcon className="h-3.5 w-3.5" />
                        Start over
                    </button>
                </div>
            )}

            <p aria-live="polite" className="mt-2 h-4 text-xs font-medium text-slate-500">
                {last}
            </p>
        </div>
    );
}

// ---- The preview with its role tabs --------------------------------------------------

export function AuthDemo() {
    const [role, setRole] = useState<DemoRole>("student");
    const pillId = useId();
    const current = TABS.find((tab) => tab.id === role) ?? TABS[0];

    return (
        <div role="group" aria-label="Preview of the three roles" className="w-full max-w-md">
            <div role="tablist" className="mb-3 inline-flex gap-1 rounded-xl bg-white/10 p-1">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={tab.id === role}
                        onClick={() => setRole(tab.id)}
                        className={cn(
                            "relative rounded-[9px] px-4 py-1.5 text-sm font-semibold transition-colors",
                            tab.id === role ? "text-ink" : "text-white/70 hover:text-white",
                        )}
                    >
                        {tab.id === role && (
                            <motion.span
                                layoutId={pillId}
                                className="absolute inset-0 rounded-[9px] bg-white"
                                transition={{ type: "spring", stiffness: 480, damping: 36 }}
                            />
                        )}
                        <span className="relative">{tab.label}</span>
                    </button>
                ))}
            </div>

            <p className="mb-3 h-5 text-sm text-white/65">{current.line}</p>

            <div className="rounded-sheet bg-surface p-5 text-slate-900 shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)]">
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={role}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                    >
                        {role === "student" && <StudentView />}
                        {role === "teacher" && <TeacherView />}
                        {role === "admin" && <AdminView />}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
