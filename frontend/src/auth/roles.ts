import type { Role } from "../lib/types";

export const ROLES: Role[] = ["Admin", "Teacher", "Student"];

export function homePathFor(role: Role): string {
    switch (role) {
        case "Admin":
            return "/admin";
        case "Teacher":
            return "/teacher";
        case "Student":
            return "/student";
    }
}