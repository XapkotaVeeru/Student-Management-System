import type { ReactNode } from "react";
import { Card, EmptyState, ErrorBlock, LoadingBlock } from "../ui/primitives";

interface ListQuery<T> {
    data: T[] | undefined;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => unknown;
}

interface SimpleListCardProps<T> {
    title: string;
    query: ListQuery<T>;
    itemKey: (item: T) => string | number;
    renderItem: (item: T) => ReactNode;
    emptyTitle: string;
    emptyHint?: string;
}

// A titled card with a short list, including loading, error and empty states.
export function SimpleListCard<T>({ title, query, itemKey, renderItem, emptyTitle, emptyHint }: SimpleListCardProps<T>) {
    const { data, isLoading, isError, error, refetch } = query;

    return (
        <Card>
            <h2 className="border-b border-slate-200 px-5 py-3 text-sm font-semibold text-slate-900">{title}</h2>
            {isLoading ? (
                <LoadingBlock />
            ) : isError ? (
                <ErrorBlock message={error?.message ?? "Could not load data"} onRetry={() => void refetch()} />
            ) : !data || data.length === 0 ? (
                <EmptyState title={emptyTitle} hint={emptyHint} />
            ) : (
                <ul className="divide-y divide-slate-100">
                    {data.map((item) => (
                        <li key={itemKey(item)} className="px-5 py-3 text-sm">
                            {renderItem(item)}
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
