// Client-side middleware that attaches the local JWT token to server function calls.
// Must be registered as a global `functionMiddleware` in `src/start.ts`.
import { createMiddleware } from "@tanstack/react-start";

export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    let token: string | null = null;
    if (typeof window !== "undefined") {
      token = localStorage.getItem("auth_token");
    }
    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },
);
