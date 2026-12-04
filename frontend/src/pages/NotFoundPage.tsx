import { Link } from "react-router-dom";

export function NotFoundPage() {
    return (
        <div className="flex min-h-full flex-col items-center justify-center gap-3 px-4 py-16 text-center">
            <p className="text-5xl font-semibold text-slate-300">404</p>
            <p className="text-sm text-slate-600">This page does not exist.</p>
            <Link to="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                Go to the start page
            </Link>
        </div>
    );
}