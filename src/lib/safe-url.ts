/**
 * Returns a safe href value. Allows only:
 *  - http(s):// absolute URLs
 *  - relative paths starting with "/"
 *  - hash anchors starting with "#"
 *  - mailto: and tel:
 * Anything else (e.g. javascript:, data:, vbscript:) is replaced with "#".
 */
export function safeHref(value: string | null | undefined): string {
  if (!value) return "#";
  const v = value.trim();
  if (!v) return "#";
  if (v.startsWith("#") || v.startsWith("/")) return v;
  if (/^(https?:|mailto:|tel:)/i.test(v)) return v;
  return "#";
}

/** Zod refinement: accept the same safe set as safeHref. */
export function isSafeHref(value: string): boolean {
  return /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(value.trim());
}

/**
 * SSRF guard for outbound webhook URLs.
 * Requires https and blocks localhost / private / link-local / metadata hosts.
 */
export function isPublicHttpsUrl(value: string): { ok: boolean; reason?: string } {
  let u: URL;
  try {
    u = new URL(value);
  } catch {
    return { ok: false, reason: "Invalid URL" };
  }
  if (u.protocol !== "https:") return { ok: false, reason: "Only https:// is allowed" };
  const host = u.hostname.toLowerCase();
  if (!host) return { ok: false, reason: "Missing host" };

  // Block obvious local / metadata hostnames.
  const blockedHosts = ["localhost", "ip6-localhost", "ip6-loopback", "metadata.google.internal"];
  if (blockedHosts.includes(host)) return { ok: false, reason: "Host is not allowed" };
  if (host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return { ok: false, reason: "Host is not allowed" };
  }

  // IPv4 literal checks.
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a === 10) return { ok: false, reason: "Private IP" };
    if (a === 127) return { ok: false, reason: "Loopback IP" };
    if (a === 0) return { ok: false, reason: "Reserved IP" };
    if (a === 169 && b === 254) return { ok: false, reason: "Link-local / metadata IP" };
    if (a === 172 && b >= 16 && b <= 31) return { ok: false, reason: "Private IP" };
    if (a === 192 && b === 168) return { ok: false, reason: "Private IP" };
    if (a >= 224) return { ok: false, reason: "Reserved IP" };
  }

  // IPv6 literal: block loopback / link-local / unique-local / unspecified.
  if (host.startsWith("[") && host.endsWith("]")) {
    const ip6 = host.slice(1, -1).toLowerCase();
    if (ip6 === "::1" || ip6 === "::") return { ok: false, reason: "Loopback / unspecified IPv6" };
    if (ip6.startsWith("fe80:") || ip6.startsWith("fc") || ip6.startsWith("fd")) {
      return { ok: false, reason: "Private / link-local IPv6" };
    }
  }

  return { ok: true };
}
