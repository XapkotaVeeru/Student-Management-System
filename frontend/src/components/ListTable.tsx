import { cn } from "../ui/cn";
import type { Column } from "../ui/DataTable";
import { DataTable, TableSkeleton } from "../ui/DataTable";
import { Card, ErrorBlock } from "../ui/primitives";

// The part of a query result a plain (not paged) list needs.
interface ListQuery<T> {
    data: T[] | undefined;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => unknown;
}

interface ListTableProps<T> {
    query: ListQuery<T>;
    columns: Column<T>[];
    rowKey: (row: T) => string | number;
    emptyTitle?: string;
    emptyHint?: string;
    // Use when the rows were filtered after loading.
    rows?: T[];
}

// Like PagedTable, for endpoints that return a plain array (no pagination).
export function ListTable<T>({ query, columns, rowKey, emptyTitle, emptyHint, rows }: ListTableProps<T>) {
    const { data, isLoading, isFetching, isError, error, refetch } = query;

    return (
        <Card className={cn("overflow-hidden", isFetching && !isLoading && "opacity-70 transition-opacity")}>
            {isLoading ? (
                <TableSkeleton columns={columns.length} />
            ) : isError ? (
                <ErrorBlock message={error?.message ?? "Could not load data"} onRetry={() => void refetch()} />
            ) : (
                <DataTable
                    columns={columns}
                    rows={rows ?? data ?? []}
                    rowKey={rowKey}
                    emptyTitle={emptyTitle}
                    emptyHint={emptyHint}
                />
            )}
        </Card>
    );
}
