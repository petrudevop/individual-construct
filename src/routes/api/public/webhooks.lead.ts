import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";
import { query } from "@/lib/db.server";

/**
 * Public webhook endpoint for receiving leads from external integrations
 * (e.g. landing pages, third-party forms). Requests are authenticated either
 * with a shared bearer secret or with an HMAC-SHA256 signature of the body
 * computed with the same secret.
 *
 * Required header (one of):
 *   - Authorization: Bearer <LEAD_INGRESS_WEBHOOK_SECRET>
 *   - X-Webhook-Signature: sha256=<hex>
 */

const PayloadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(4).max(40),
  location: z.string().trim().max(200).optional(),
  service_type: z.string().trim().max(200).optional(),
  message: z.string().trim().max(5000).optional(),
  page_url: z.string().max(2000).optional(),
  source: z.string().max(100).optional(),
  utm_source: z.string().max(200).optional(),
  utm_medium: z.string().max(200).optional(),
  utm_campaign: z.string().max(200).optional(),
});

function safeEq(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

function verifyAuth(request: Request, rawBody: string, secret: string): boolean {
  const auth = request.headers.get("authorization");
  if (auth && auth.startsWith("Bearer ")) {
    return safeEq(auth.slice(7).trim(), secret);
  }
  const sig = request.headers.get("x-webhook-signature");
  if (sig) {
    const provided = sig.startsWith("sha256=") ? sig.slice(7) : sig;
    const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
    return safeEq(provided, expected);
  }
  return false;
}

export const Route = createFileRoute("/api/public/webhooks/lead")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.LEAD_INGRESS_WEBHOOK_SECRET;
        if (!secret) {
          return new Response("Webhook not configured", { status: 503 });
        }

        const rawBody = await request.text();
        if (rawBody.length > 50_000) {
          return new Response("Payload too large", { status: 413 });
        }

        if (!verifyAuth(request, rawBody, secret)) {
          return new Response("Unauthorized", { status: 401 });
        }

        let parsed: unknown;
        try {
          parsed = JSON.parse(rawBody);
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const result = PayloadSchema.safeParse(parsed);
        if (!result.success) {
          return Response.json(
            { error: "Invalid payload", details: result.error.flatten() },
            { status: 400 },
          );
        }
        const data = result.data;

        const { rows } = await query(
          `INSERT INTO leads (name, phone, location, service_type, message, page_url, source, utm_source, utm_medium, utm_campaign)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           RETURNING id`,
          [
            data.name,
            data.phone,
            data.location ?? null,
            data.service_type ?? null,
            data.message ?? null,
            data.page_url ?? null,
            data.source ?? "webhook",
            data.utm_source ?? null,
            data.utm_medium ?? null,
            data.utm_campaign ?? null,
          ],
        );

        if (!rows[0]) {
          return Response.json({ error: "Insert failed" }, { status: 500 });
        }

        return Response.json({ ok: true, lead_id: rows[0].id }, { status: 201 });
      },
    },
  },
});
