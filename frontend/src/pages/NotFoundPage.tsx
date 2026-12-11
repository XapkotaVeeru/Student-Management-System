import { Link } from "react-router-dom";

export function NotFoundPage() {
    return (
        <div className="flex min-h-full flex-col items-center justify-center gap-4 px-4 py-16 text-center">
            <p className="circled font-hand text-7xl leading-none text-pen">404</p>
            <h1 className="mt-4 text-2xl text-slate-900">This page does not exist</h1>
            <p className="max-w-sm text-sm text-slate-600">The link may be wrong, or the page may have moved.</p>
            <Link to="/" className="text-sm font-medium text-indigo-700 underline underline-offset-2 hover:text-indigo-800">
                Go to the start page
            </Link>
        </div>
    );
}