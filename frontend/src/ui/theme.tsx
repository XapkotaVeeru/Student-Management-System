import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type ThemeChoice = "light" | "dark" | "system";

interface ThemeContextValue {
    choice: ThemeChoice;
    // What is actually shown right now (a "system" choice resolves to light or dark).
    resolved: "light" | "dark";
    setChoice: (choice: ThemeChoice) => void;
    toggle: () => void;
}

const STORAGE_KEY = "sms-theme";
const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStored(): ThemeChoice {
    try {
        const value = localStorage.getItem(STORAGE_KEY);
        if (value === "light" || value === "dark" || value === "system") return value;
    } catch {
        // Storage can be blocked (private mode); fall back to the system setting.
    }
    return "system";
}

function systemPrefersDark(): boolean {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [choice, setChoiceState] = useState<ThemeChoice>(readStored);
    const [systemDark, setSystemDark] = useState(systemPrefersDark);

    // Follow the operating system while the choice is "system".
    useEffect(() => {
        const query = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
        query.addEventListener("change", onChange);
        return () => query.removeEventListener("change", onChange);
    }, []);

    const resolved: "light" | "dark" = choice === "system" ? (systemDark ? "dark" : "light") : choice;

    useEffect(() => {
        document.documentElement.classList.toggle("dark", resolved === "dark");
    }, [resolved]);

    const setChoice = useCallback((next: ThemeChoice) => {
        // Fade colours for a moment so the switch does not flash.
        const root = document.documentElement;
        root.classList.add("theme-switching");
        window.setTimeout(() => root.classList.remove("theme-switching"), 320);

        setChoiceState(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Not saving is fine; the choice still applies for this visit.
        }
    }, []);

    const toggle = useCallback(() => setChoice(resolved === "dark" ? "light" : "dark"), [resolved, setChoice]);

    const value = useMemo<ThemeContextValue>(
        () => ({ choice, resolved, setChoice, toggle }),
        [choice, resolved, setChoice, toggle],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme must be used inside <ThemeProvider>");
    return context;
}
