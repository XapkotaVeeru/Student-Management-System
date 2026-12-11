import type { ReactNode } from "react";
import { cn } from "./cn";
import { Button, Card, EmptyState, ErrorBlock, LoadingBlock } from "./primitives";
import type { Paged } from "../lib/types";

export interface Column<T> {
    header: string;
    cell: (row: T) => ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    rows: T[];
    rowKey: (row: T) => string | number;
    emptyTitle?: string;
    emptyHint?: string;
}

export function DataTable<T>({ columns, rows, rowKey, emptyTitle = "Nothing to show", emptyHint }: DataTableProps<T>) {
    if (rows.length === 0) {
        return <EmptyState title={emptyTitle} hint={emptyHint} />;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
                <thead>
                <tr className="border-b-2 border-slate-300 bg-slate-50">
                    {columns.map((column) => (
                        <th
                            key={column.header}
                            className={cn("px-4 py-3 text-left text-xs font-semibold text-slate-600", column.className)}
                        >
                            {column.header}
                        </th>
                    ))}
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                    <tr key={rowKey(row)} className="transition-colors hover:bg-indigo-50/50">
                        {columns.map((column) => (
                            <td key={column.header} className={cn("px-4 py-3 text-slate-700", column.className)}>
                                {column.cell(row)}
                            </td>
                        ))}
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

interface PaginationProps {
    page: number;
    totalPages: number;
    totalCount: number;
    onPage: (page: number) => void;
}

export function Pagination({ page, totalPages, totalCount, onPage }: PaginationProps) {
    return (
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
            <span>
                {totalCount} {totalCount === 1 ? "item" : "items"}
            </span>
            <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
                    Previous
                </Button>
                <span>
                    Page {page} of {Math.max(totalPages, 1)}
                </span>
                <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
                    Next
                </Button>
            </div>
        </div>
    );
}

// The part of a query result the table needs (matches TanStack Query's result).
interface PagedQuery<T> {
    data: Paged<T> | undefined;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => unknown;
}

interface PagedTableProps<T> {
    query: PagedQuery<T>;
    columns: Column<T>[];
    rowKey: (row: T) => string | number;
    onPage: (page: number) => void;
    emptyTitle?: string;
    emptyHint?: string;
}

// A card with loading / error / empty states, the table, and pagination.
export function PagedTable<T>({ query, columns, rowKey, onPage, emptyTitle, emptyHint }: PagedTableProps<T>) {
    const { data, isLoading, isFetching, isError, error, refetch } = query;

    return (
        <Card className={cn("overflow-hidden", isFetching && !isLoading && "opacity-70 transition-opacity")}>
            {isLoading ? (
                <LoadingBlock />
            ) : isError ? (
                <ErrorBlock message={error?.message ?? "Could not load data"} onRetry={() => void refetch()} />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={data?.items ?? []}
                        rowKey={rowKey}
                        emptyTitle={emptyTitle}
                        emptyHint={emptyHint}
                    />
                    {data && data.totalCount > 0 && (
                        <Pagination
                            page={data.page}
                            totalPages={data.totalPages}
                            totalCount={data.totalCount}
                            onPage={onPage}
                        />
                    )}
                </>
            )}
        </Card>
    );
}

// Search box + any filters, laid out in a row above a table.
export function FilterBar({ children }: { children: ReactNode }) {
    return <div className="mb-4 flex flex-wrap items-end gap-3">{children}</div>;
}

interface SearchBoxProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export function SearchBox({ value, onChange, placeholder = "Search..." }: SearchBoxProps) {
    return (
        <div className="relative w-64">
            <svg
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
            >
                <circle cx="9" cy="9" r="5.5" />
                <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
            </svg>
            <input
                type="search"
                value={value}
                onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
        </div>
    );
}