import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api } from "./api";
import type { Params } from "./api";
import type { Paged } from "./types";
import { useToast } from "../ui/Toast";

// Every query key is [apiPath, params]. Mutations invalidate by path prefix.

export function usePaged<T>(path: string, params: Params, enabled = true) {
    return useQuery({
        queryKey: [path, params],
        queryFn: () => api.get<Paged<T>>(path, params),
        placeholderData: keepPreviousData,
        enabled,
    });
}

// A list the API returns as a plain array (not paged).
export function useList<T>(path: string, params?: Params, enabled = true) {
    return useQuery({
        queryKey: [path, params ?? {}],
        queryFn: () => api.get<T[]>(path, params),
        enabled,
    });
}

// A single object (for example a profile).
export function useItem<T>(path: string, enabled = true) {
    return useQuery({
        queryKey: [path, {}],
        queryFn: () => api.get<T>(path),
        enabled,
    });
}

export function useDebounced<T>(value: T, delay = 350): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), delay);
        return () => window.clearTimeout(timer);
    }, [value, delay]);

    return debounced;
}

// Search text + page number for a paged list. Changing the search goes back to page 1.
export function useSearchPaging() {
    const [search, setSearchValue] = useState("");
    const [page, setPage] = useState(1);
    const debouncedSearch = useDebounced(search);

    return {
        search,
        debouncedSearch,
        page,
        setPage,
        setSearch: (value: string) => {
            setSearchValue(value);
            setPage(1);
        },
        resetPage: () => setPage(1),
    };
}

interface MutationOptions<TData> {
    // Toast text shown on success.
    success?: string | ((data: TData) => string);
    // API path prefixes whose cached lists must reload, for example ["/class", "/exam"].
    invalidate?: string[];
    onDone?: (data: TData) => void;
}

// Runs a create/update/delete call, shows a toast, refreshes the affected lists.
export function useApiMutation<TVars, TData = unknown>(
    run: (vars: TVars) => Promise<TData>,
    options: MutationOptions<TData> = {},
) {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: run,
        onSuccess: (data: TData) => {
            const prefixes = options.invalidate ?? [];

            if (prefixes.length > 0) {
                void queryClient.invalidateQueries({
                    predicate: (query: { queryKey: readonly unknown[] }) => {
                        const first = query.queryKey[0];
                        return typeof first === "string" && prefixes.some((prefix) => first.startsWith(prefix));
                    },
                });
            }

            const message = typeof options.success === "function" ? options.success(data) : options.success;
            toast.success(message ?? "Done");

            options.onDone?.(data);
        },
        onError: (error: Error) => toast.error(error.message),
    });
}