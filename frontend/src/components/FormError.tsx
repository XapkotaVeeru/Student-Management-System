import { CircleAlert } from "lucide-react";

// Shows a server error inside a form (renders nothing when there is no error).
export function FormError({ message }: { message?: string | null }) {
    if (!message) return null;

    return (
        <p
            role="alert"
            className="tone-red mt-4 flex items-start gap-2 rounded-control px-3 py-2.5 text-sm font-medium"
        >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            {message}
        </p>
    );
}
