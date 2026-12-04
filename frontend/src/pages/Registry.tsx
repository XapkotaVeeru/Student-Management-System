import type { ReactNode } from "react";

// Maps a route (for example "/admin/classes") to its screen.
// Any route that is not listed here shows the "coming next" placeholder.
// Each new screen we build gets one line added below.
export const pages: Record<string, ReactNode> = {};