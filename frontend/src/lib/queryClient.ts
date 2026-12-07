import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./api";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            staleTime: 15_000,
            // Do not retry 4xx answers (they will not change); retry other failures once.
            retry: (failureCount: number, error: Error) => {
                if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
                return failureCount < 1;
            },
        },
    },
});