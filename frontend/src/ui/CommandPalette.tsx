import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "./cn";
import { Kbd } from "./primitives";

export interface Command {
    id: string;
    label: string;
    group: string;
    icon?: ReactNode;
    run: () => void;
}

interface CommandPaletteProps {
    open: boolean;
    onClose: () => void;
    commands: Command[];
}

// Ctrl+K / Cmd+K: jump to any page or run an action from the keyboard.
export function CommandPalette({ open, onClose, commands }: CommandPaletteProps) {
    return (
        <AnimatePresence>{open && <PaletteDialog onClose={onClose} commands={commands} />}</AnimatePresence>
    );
}

// Bolds the part of the label that matches what was typed.
function Highlight({ text, needle }: { text: string; needle: string }) {
    const index = needle ? text.toLowerCase().indexOf(needle) : -1;
    if (index < 0) return <>{text}</>;

    return (
        <>
            {text.slice(0, index)}
            <b className="font-bold underline decoration-sun decoration-2 underline-offset-4">{text.slice(index, index + needle.length)}</b>
            {text.slice(index + needle.length)}
        </>
    );
}

function PaletteDialog({ onClose, commands }: { onClose: () => void; commands: Command[] }) {
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const listRef = useRef<HTMLUListElement>(null);

    const needle = query.trim().toLowerCase();

    const results = useMemo(() => {
        if (!needle) return commands;
        return commands.filter((command) => command.label.toLowerCase().includes(needle));
    }, [commands, needle]);

    // Keep the highlighted row inside the visible part of the list.
    useEffect(() => {
        listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }, [active]);

    function choose(command: Command | undefined) {
        if (!command) return;
        onClose();
        command.run();
    }

    function onKeyDown(event: { key: string; preventDefault: () => void }) {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((current) => (results.length === 0 ? 0 : (current + 1) % results.length));
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((current) => (results.length === 0 ? 0 : (current - 1 + results.length) % results.length));
        } else if (event.key === "Enter") {
            event.preventDefault();
            choose(results[active]);
        } else if (event.key === "Escape") {
            onClose();
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[14vh]">
            <motion.div
                className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[3px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
            />
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Search pages and actions"
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 500, damping: 34 }}
                className="relative z-10 w-full max-w-xl overflow-hidden rounded-sheet border border-slate-200/70 bg-surface-raised shadow-pop"
            >
                <div className="flex items-center gap-3 border-b border-slate-200/70 px-5">
                    <Search className="h-5 w-5 text-slate-400" />
                    <input
                        autoFocus
                        value={query}
                        onChange={(e: { target: { value: string } }) => {
                            setQuery(e.target.value);
                            setActive(0);
                        }}
                        onKeyDown={onKeyDown}
                        placeholder="Jump to a page or run an action"
                        aria-label="Search pages and actions"
                        className="w-full bg-transparent py-4 text-base text-slate-900 outline-none placeholder:text-slate-400"
                    />
                    <Kbd>Esc</Kbd>
                </div>

                <ul ref={listRef} role="listbox" className="max-h-80 overflow-y-auto p-2">
                    {results.length === 0 && (
                        <li className="px-3 py-8 text-center text-sm text-slate-500">Nothing matches "{query}".</li>
                    )}
                    {results.map((command, index) => {
                        const showGroup = index === 0 || results[index - 1].group !== command.group;
                        return (
                            <li key={command.id} role="presentation">
                                {showGroup && <p className="px-3 pb-1 pt-3 text-xs font-semibold text-slate-400">{command.group}</p>}
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={index === active}
                                    data-index={index}
                                    onMouseMove={() => setActive(index)}
                                    onClick={() => choose(command)}
                                    className={cn(
                                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                                        index === active ? "bg-indigo-600 text-white" : "text-slate-700",
                                    )}
                                >
                                    <span className={cn("shrink-0", index === active ? "text-sun" : "text-slate-400")}>
                                        {command.icon}
                                    </span>
                                    <span className="flex-1 font-medium">
                                        <Highlight text={command.label} needle={needle} />
                                    </span>
                                    {index === active && <CornerDownLeft className="h-4 w-4 text-white/70" />}
                                </button>
                            </li>
                        );
                    })}
                </ul>

                <div className="flex items-center gap-4 border-t border-slate-200/70 bg-slate-50 px-5 py-2.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                        <Kbd>&uarr;</Kbd>
                        <Kbd>&darr;</Kbd> to move
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Kbd>Enter</Kbd> to open
                    </span>
                </div>
            </motion.div>
        </div>
    );
}
