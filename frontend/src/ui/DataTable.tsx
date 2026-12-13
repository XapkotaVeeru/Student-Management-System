import type { KeyboardEvent, ReactNode } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { cn } from "./cn";
import { Button, Card, EmptyState, ErrorBlock, Skeleton } from "./primitives";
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
    // Makes every row clickable (and reachable with the keyboard).
    onRowClick?: (row: T) => void;
}

export function DataTable<T>({
                                 columns,
                                 rows,
                                 rowKey,
                                 emptyTitle = "Nothing to show",
                                 emptyHint,
                                 onRowClick,
                             }: DataTableProps<T>) {
    if (rows.length === 0) {
        return <EmptyState title={emptyTitle} hint={emptyHint} />;
    }

    function onKeyDown(event: KeyboardEvent<HTMLTableRowElement>, row: T) {
        if (!onRowClick) return;
        // Ignore keys pressed inside buttons or links within the row.
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onRowClick(row);
        }
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
                <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80">
                    {columns.map((column) => (
                        <th
                            key={column.header}
                            scope="col"
                            className={cn("whitespace-nowrap px-5 py-3 text-left text-xs font-semibold text-slate-500", column.className)}
                        >
                            {column.header}
                        </th>
                    ))}
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                {rows.map((row, rowIndex) => (
                    <motion.tr
                        key={rowKey(row)}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, delay: Math.min(rowIndex * 0.018, 0.2), ease: "easeOut" }}
                        onClick={onRowClick ? () => onRowClick(row) : undefined}
                        onKeyDown={onRowClick ? (event) => onKeyDown(event, row) : undefined}
                        tabIndex={onRowClick ? 0 : undefined}
                        className={cn(
                            "group transition-colors hover:bg-slate-50",
                            onRowClick && "cursor-pointer focus-visible:bg-slate-50 focus-visible:outline-offset-[-2px]",
                        )}
                    >
                        {columns.map((column, index) => (
                            <td
                                key={column.header}
                                className={cn(
                                    "px-5 py-3.5 align-middle text-slate-700 transition-shadow",
                                    index === 0 && "group-hover:shadow-[inset_3px_0_0_0_var(--color-indigo-500)]",
                                    column.className,
                                )}
                            >
                                {column.cell(row)}
                            </td>
                        ))}
                    </motion.tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

// ---- Loading skeleton that has the same number of columns as the real table ---------

export function TableSkeleton({ columns, rows = 6 }: { columns: number; rows?: number }) {
    return (
        <div role="status" aria-label="Loading" className="overflow-hidden">
            <div className="border-b border-slate-200/80 bg-slate-50/80 px-5 py-3.5">
                <Skeleton className="h-3 w-24" />
            </div>
            <div className="divide-y divide-slate-100">
                {Array.from({ length: rows }, (_, row) => (
                    <div key={row} className="flex items-center gap-5 px-5 py-3.5">
                        {Array.from({ length: Math.min(columns, 5) }, (_, cell) => (
                            <Skeleton
                                key={cell}
                                className={cn("h-5", cell === 0 ? "w-48 max-w-[34%]" : "flex-1")}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ---- Pagination ----------------------------------------------------------------------

interface PaginationProps {
    page: number;
    totalPages: number;
    totalCount: number;
    pageSize?: number;
    onPage: (page: number) => void;
}

// 1 2 3 ... 9 10 style list of page numbers; null stands for the dots.
function pageList(page: number, totalPages: number): Array<number | null> {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

    const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
    const sorted = [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);

    const result: Array<number | null> = [];
    sorted.forEach((value, index) => {
        if (index > 0 && value - sorted[index - 1] > 1) result.push(null);
        result.push(value);
    });
    return result;
}

export function Pagination({ page, totalPages, totalCount, pageSize, onPage }: PaginationProps) {
    const pages = Math.max(totalPages, 1);
    const from = pageSize ? (page - 1) * pageSize + 1 : undefined;
    const to = pageSize ? Math.min(page * pageSize, totalCount) : undefined;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3 text-sm text-slate-500">
            <span className="tnum">
                {from !== undefined && to !== undefined ? (
                    <>
                        Showing <b className="font-semibold text-slate-800">{from}-{to}</b> of{" "}
                        <b className="font-semibold text-slate-800">{totalCount}</b>
                    </>
                ) : (
                    <>
                        {totalCount} {totalCount === 1 ? "item" : "items"}
                    </>
                )}
            </span>

            <nav aria-label="Pagination" className="flex items-center gap-1">
                <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                {pageList(page, pages).map((value, index) =>
                    value === null ? (
                        <span key={`gap-${index}`} className="px-1 text-slate-400" aria-hidden="true">
                            ...
                        </span>
                    ) : (
                        <button
                            key={value}
                            type="button"
                            onClick={() => onPage(value)}
                            aria-label={`Page ${value}`}
                            aria-current={value === page ? "page" : undefined}
                            className={cn(
                                "tnum h-8 min-w-8 rounded-control px-2 text-xs font-semibold transition-colors",
                                value === page
                                    ? "bg-indigo-600 text-white shadow-[0_1px_2px_0_rgb(20_30_102/0.4)]"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                            )}
                        >
                            {value}
                        </button>
                    ),
                )}

                <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </nav>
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
    onRowClick?: (row: T) => void;
}

// A card with loading / error / empty states, the table, and pagination.
export function PagedTable<T>({ query, columns, rowKey, onPage, emptyTitle, emptyHint, onRowClick }: PagedTableProps<T>) {
    const { data, isLoading, isFetching, isError, error, refetch } = query;

    return (
        <Card className="relative overflow-hidden">
            {/* A thin bar slides along the top while a new page or filter loads */}
            {isFetching && !isLoading && (
                <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left bg-indigo-500"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 0.85 }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                />
            )}
            <div className={cn("transition-opacity duration-200", isFetching && !isLoading && "opacity-60")}>
                {isLoading ? (
                    <TableSkeleton columns={columns.length} />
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
                            onRowClick={onRowClick}
                        />
                        {data && data.totalCount > 0 && (
                            <Pagination
                                page={data.page}
                                totalPages={data.totalPages}
                                totalCount={data.totalCount}
                                pageSize={data.pageSize}
                                onPage={onPage}
                            />
                        )}
                    </>
                )}
            </div>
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
        <div className="relative w-80 max-w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
                type="text"
                value={value}
                onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="h-10 w-full rounded-control border border-slate-200 bg-surface pl-10 pr-9 text-sm shadow-[0_1px_2px_0_rgb(15_20_50/0.04)] transition-[border-color,box-shadow] placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => onChange("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}
