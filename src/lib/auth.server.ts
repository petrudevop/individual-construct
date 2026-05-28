// Server-side auth functions: login, verify JWT, hash passwords
// Runs ONLY on the server (Node.js) — never shipped to the browser.
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { query } from "./db.server";

function getJwtSecret(): string {
  return process.env.JWT_SECRET || "0BRuzqQdrLs5e848AU4/z8arOFVGq9NRewmLdpdcu/5wj1OcO+2EqyJdcV1Z6XcH";
}

// ---- Login server function ----
const LoginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
});

export const loginFn = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => LoginSchema.parse(i))
  .handler(async ({ data }) => {
    const bName = "bcryptjs";
    const jName = "jsonwebtoken";
    const bcrypt = (await import(/* @vite-ignore */ bName)).default;
    const jwt = (await import(/* @vite-ignore */ jName)).default;

    const { rows } = await query(
      `SELECT u.id, u.email, u.password_hash, ur.role
       FROM public.users u
       LEFT JOIN public.user_roles ur ON ur.user_id = u.id
       WHERE u.email = $1
       LIMIT 1`,
      [data.email.toLowerCase().trim()],
    );

    if (rows.length === 0) {
      throw new Error("Email sau parolă incorectă.");
    }

    const user = rows[0];
    const valid = await bcrypt.compare(data.password, user.password_hash);
    if (!valid) {
      throw new Error("Email sau parolă incorectă.");
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role || "admin" },
      getJwtSecret(),
      { expiresIn: "7d" },
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role || "admin",
      },
    };
  });

// ---- Verify token (called from middleware) ----
export async function verifyToken(token: string): Promise<{ sub: string; email: string; role: string }> {
  const jName = "jsonwebtoken";
  const jwt = (await import(/* @vite-ignore */ jName)).default;
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as {
      sub: string;
      email: string;
      role: string;
    };
    return decoded;
  } catch {
    throw new Error("Unauthorized: Invalid or expired token");
  }
}

// ---- Get current user info ----
export const getMeFn = createServerFn({ method: "GET" }).handler(async () => {
  const request = getRequest();
  const authHeader = request?.headers?.get?.("authorization");
  if (!authHeader?.startsWith("Bearer ")) return { user: null };

  try {
    const decoded = await verifyToken(authHeader.replace("Bearer ", ""));
    return {
      user: { id: decoded.sub, email: decoded.email, role: decoded.role },
    };
  } catch {
    return { user: null };
  }
});

// ---- Hash a password (utility for creating users) ----
export async function hashPassword(password: string): Promise<string> {
  const bName = "bcryptjs";
  const bcrypt = (await import(/* @vite-ignore */ bName)).default;
  return bcrypt.hash(password, 10);
}
