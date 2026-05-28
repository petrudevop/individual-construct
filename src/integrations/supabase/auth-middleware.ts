// Local JWT auth middleware — replaces Supabase auth middleware
import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { verifyToken } from "@/lib/auth.server";

export const requireSupabaseAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const request = getRequest();

    if (!request?.headers) {
      throw new Error("Unauthorized: No request headers available");
    }

    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      throw new Error("Unauthorized: No authorization header provided");
    }

    if (!authHeader.startsWith("Bearer ")) {
      throw new Error("Unauthorized: Only Bearer tokens are supported");
    }

    const token = authHeader.replace("Bearer ", "");
    if (!token) {
      throw new Error("Unauthorized: Token missing");
    }

    let user;
    try {
      const decoded = await verifyToken(token);
      user = { id: decoded.sub, email: decoded.email, role: decoded.role };
    } catch (err: any) {
      throw new Error(err.message || "Unauthorized");
    }

    return next({ context: { user, userId: user.id } });
  },
);
