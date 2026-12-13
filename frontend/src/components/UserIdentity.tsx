import type { UserDto } from "../lib/types";
import { Avatar } from "../ui/primitives";
import { cn } from "../ui/cn";

// "First Last" from the profile, or an empty string when the account has no name
// (administrators have no profile, and a new account may not have a name yet).
export function userFullName(user: Pick<UserDto, "firstName" | "lastName">): string {
    return [user.firstName, user.lastName]
        .map((part) => part?.trim() ?? "")
        .filter(Boolean)
        .join(" ");
}

interface UserIdentityProps {
    user: UserDto;
    size?: number;
    // Text shown after the name, for example "(you)".
    suffix?: string;
    className?: string;
}

// Avatar + the person's name with the username under it.
// Without a name, only the username is shown.
export function UserIdentity({ user, size = 38, suffix, className }: UserIdentityProps) {
    const name = userFullName(user);
    const suffixText = suffix ? <span className="ml-2 text-xs font-normal text-slate-500">{suffix}</span> : null;

    return (
        <span className={cn("flex min-w-0 items-center gap-3", className)}>
            <Avatar name={name || user.username} size={size} />
            <span className="min-w-0 leading-tight">
                {name ? (
                    <>
                        <span className="block truncate font-semibold text-slate-900">
                            {name}
                            {suffixText}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-slate-500">{user.username}</span>
                    </>
                ) : (
                    <span className="block truncate font-semibold text-slate-900">
                        {user.username}
                        {suffixText}
                    </span>
                )}
            </span>
        </span>
    );
}
