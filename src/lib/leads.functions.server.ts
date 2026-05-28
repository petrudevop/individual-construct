import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createHash, createHmac } from "crypto";
import { query } from "./db.server";
import { isPublicHttpsUrl } from "./safe-url";

const LeadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(4).max(40),
  location: z.string().trim().max(200).optional().or(z.literal("")),
  service_type: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().max(5000).optional().or(z.literal("")),
  page_url: z.string().max(2000).optional().or(z.literal("")),
  source: z.string().max(100).optional().or(z.literal("")),
  utm_source: z.string().max(200).optional().or(z.literal("")),
  utm_medium: z.string().max(200).optional().or(z.literal("")),
  utm_campaign: z.string().max(200).optional().or(z.literal("")),
  utm_content: z.string().max(200).optional().or(z.literal("")),
  utm_term: z.string().max(200).optional().or(z.literal("")),
  gclid: z.string().max(500).optional().or(z.literal("")),
  fbclid: z.string().max(500).optional().or(z.literal("")),
});

function clean<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== "") out[k] = v;
  }
  return out;
}

const RATE_LIMIT_MAX = 5; // max leads per window
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function clientIpFromRequest(): string {
  try {
    const req = getRequest();
    const h = req?.headers;
    if (!h) return "unknown";
    const fwd = h.get("cf-connecting-ip") || h.get("x-real-ip") || h.get("x-forwarded-for") || "";
    const ip = fwd.split(",")[0]?.trim();
    return ip || "unknown";
  } catch {
    return "unknown";
  }
}

async function enforceRateLimit(): Promise<void> {
  const ip = clientIpFromRequest();
  if (ip === "unknown") return; // do not block when we cannot identify
  const ipHash = createHash("sha256").update(ip).digest("hex");
  const now = new Date();

  const { rows } = await query(
    `SELECT count, window_start FROM lead_rate_limit WHERE ip_hash = $1 LIMIT 1`,
    [ipHash],
  );

  if (rows.length > 0) {
    const row = rows[0];
    const windowStart = new Date(row.window_start).getTime();
    if (now.getTime() - windowStart < RATE_LIMIT_WINDOW_MS) {
      if (row.count >= RATE_LIMIT_MAX) {
        throw new Error("Prea multe solicitări. Te rugăm încearcă din nou mai târziu.");
      }
      await query(
        `UPDATE lead_rate_limit SET count = $1, updated_at = $2 WHERE ip_hash = $3`,
        [row.count + 1, now.toISOString(), ipHash],
      );
      return;
    }
    // Window expired — reset.
    await query(
      `UPDATE lead_rate_limit SET count = 1, window_start = $1, updated_at = $2 WHERE ip_hash = $3`,
      [now.toISOString(), now.toISOString(), ipHash],
    );
    return;
  }

  await query(
    `INSERT INTO lead_rate_limit (ip_hash, count, window_start, updated_at) VALUES ($1, $2, $3, $4)`,
    [ipHash, 1, now.toISOString(), now.toISOString()],
  );
}

async function fireWebhook(leadId: number, payload: Record<string, unknown>) {
  const { rows: settingsRows } = await query(
    `SELECT * FROM webhook_settings WHERE id = 1 LIMIT 1`,
  );
  const settings = settingsRows[0] ?? null;

  if (!settings || !settings.webhook_active || !settings.webhook_url) {
    return { status: "webhook_disabled" as const };
  }

  const urlCheck = isPublicHttpsUrl(settings.webhook_url);
  if (!urlCheck.ok) {
    await query(
      `INSERT INTO webhook_logs (lead_id, webhook_url, webhook_method, request_payload, error_message)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        leadId,
        settings.webhook_url,
        settings.webhook_method,
        JSON.stringify(payload),
        `Blocked webhook URL: ${urlCheck.reason}`,
      ],
    );
    return { status: "webhook_failed" as const };
  }

  const body = { lead_id: leadId, ...payload };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  let responseStatus: number | null = null;
  let responseBody: string | null = null;
  let errorMessage: string | null = null;
  let webhookOk = false;
  let finalUrl = settings.webhook_url;

  try {
    if (settings.webhook_method === "POST") {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const bodyString = JSON.stringify(body);
      if (settings.webhook_secret) {
        // Send the raw secret AND an HMAC-SHA256 signature of the body so
        // receivers can verify authenticity without exposing the secret in URLs.
        headers["X-Webhook-Secret"] = settings.webhook_secret;
        headers["X-Webhook-Signature"] =
          "sha256=" +
          createHmac("sha256", settings.webhook_secret).update(bodyString).digest("hex");
      }
      const res = await fetch(settings.webhook_url, {
        method: "POST",
        headers,
        body: bodyString,
        signal: controller.signal,
      });
      responseStatus = res.status;
      responseBody = (await res.text()).slice(0, 2000);
      webhookOk = res.ok;
    } else {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(body)) {
        if (v != null && String(v) !== "") qs.append(k, String(v));
      }
      if (settings.webhook_secret) qs.append("secret", settings.webhook_secret);
      const sep = settings.webhook_url.includes("?") ? "&" : "?";
      finalUrl = `${settings.webhook_url}${sep}${qs.toString()}`;
      const res = await fetch(finalUrl, { method: "GET", signal: controller.signal });
      responseStatus = res.status;
      responseBody = (await res.text()).slice(0, 2000);
      webhookOk = res.ok;
    }
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : String(err);
  } finally {
    clearTimeout(timeout);
  }

  // Redact the webhook secret from the URL before persisting to logs so the
  // raw secret never lands in webhook_logs.webhook_url.
  let loggedUrl = finalUrl;
  try {
    const u = new URL(finalUrl);
    if (u.searchParams.has("secret")) {
      u.searchParams.set("secret", "[REDACTED]");
      loggedUrl = u.toString();
    }
  } catch {
    /* ignore URL parse errors, fall back to original */
  }

  await query(
    `INSERT INTO webhook_logs (lead_id, webhook_url, webhook_method, request_payload, response_status, response_body, error_message)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      leadId,
      loggedUrl,
      settings.webhook_method,
      JSON.stringify(body),
      responseStatus,
      responseBody,
      errorMessage,
    ],
  );

  return { status: webhookOk ? ("webhook_sent" as const) : ("webhook_failed" as const) };
}

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => LeadSchema.parse(input))
  .handler(async ({ data }) => {
    // Per-IP rate limit to mitigate spam / DoS on the public form.
    await enforceRateLimit();

    const insertPayload = clean({
      name: data.name,
      phone: data.phone,
      location: data.location || null,
      service_type: data.service_type || null,
      message: data.message || null,
      page_url: data.page_url || null,
      source: data.source || "website",
      utm_source: data.utm_source || null,
      utm_medium: data.utm_medium || null,
      utm_campaign: data.utm_campaign || null,
      utm_content: data.utm_content || null,
      utm_term: data.utm_term || null,
      gclid: data.gclid || null,
      fbclid: data.fbclid || null,
    });

    const columns = Object.keys(insertPayload);
    const values = Object.values(insertPayload) as (string | number | boolean | null)[];
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");

    const { rows } = await query(
      `INSERT INTO leads (${columns.join(", ")}) VALUES (${placeholders}) RETURNING id`,
      values,
    );

    if (!rows[0]) {
      throw new Error("Nu am putut salva solicitarea. Te rugăm încearcă din nou.");
    }
    const leadId = rows[0].id;

    // Fire webhook (non-blocking for the user: errors don't fail the response)
    let webhookStatus: "webhook_disabled" | "webhook_sent" | "webhook_failed" = "webhook_disabled";
    try {
      const result = await fireWebhook(leadId, {
        ...insertPayload,
        created_at: new Date().toISOString(),
      });
      webhookStatus = result.status;
    } catch (err) {
      console.error("Webhook fan-out failed", err);
      webhookStatus = "webhook_failed";
    }

    await query(`UPDATE leads SET webhook_status = $1 WHERE id = $2`, [webhookStatus, leadId]);

    return { ok: true, lead_id: leadId, webhook_status: webhookStatus };
  });
