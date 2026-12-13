import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Button } from "../ui/primitives";

export function NotFoundPage() {
    return (
        <div className="flex min-h-full flex-col items-center justify-center gap-5 px-4 py-16 text-center">
            <div className="flex items-center gap-2 font-display text-8xl font-bold text-slate-900" aria-label="404">
                <span aria-hidden="true">4</span>
                <motion.span
                    aria-hidden="true"
                    className="h-24 w-24 rounded-full bg-sun"
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.1 }}
                />
                <motion.span
                    aria-hidden="true"
                    className="shape-triangle h-24 w-24 bg-tomato"
                    initial={{ y: -30, opacity: 0, rotate: -20 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.22 }}
                />
            </div>
            <h1 className="text-3xl text-slate-900">This page does not exist</h1>
            <p className="max-w-sm text-sm text-slate-500">The link may be wrong, or the page may have moved.</p>
            <Link to="/">
                <Button>Go to the start page</Button>
            </Link>
        </div>
    );
}
