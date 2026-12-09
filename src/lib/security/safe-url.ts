/**
 * SSRF-oriented URL validation for media URLs (Meta fetches them) and
 * outbound webhook delivery targets.
 *
 * Rejects non-http(s), credentials-in-URL, localhost/link-local/private
 * hosts, and obvious metadata endpoints. Does not DNS-resolve — hostname
 * checks are best-effort against literal IPs and common private names.
 */

export type SafeUrlPurpose = "media" | "webhook";

export type SafeUrlResult =
  | { ok: true; url: URL; normalized: string }
  | { ok: false; code: string; message: string };

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata",
  "metadata.google.internal",
  "metadata.google",
]);

function isIpv4(hostname: string) {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
}

function parseIpv4(hostname: string): number[] | null {
  if (!isIpv4(hostname)) return null;
  const parts = hostname.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return null;
  }
  return parts;
}

function isPrivateOrReservedIpv4(parts: number[]) {
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isIpv6Literal(hostname: string) {
  return hostname.includes(":");
}

function isBlockedIpv6(hostname: string) {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "::1") return true;
  if (h === "::") return true;
  // Unique local, link-local, IPv4-mapped private
  if (h.startsWith("fc") || h.startsWith("fd")) return true;
  if (h.startsWith("fe8") || h.startsWith("fe9") || h.startsWith("fea") || h.startsWith("feb")) {
    return true;
  }
  if (h.startsWith("::ffff:")) {
    const mapped = h.slice("::ffff:".length);
    const parts = parseIpv4(mapped);
    if (parts && isPrivateOrReservedIpv4(parts)) return true;
  }
  return false;
}

function hostnameLooksInternal(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (BLOCKED_HOSTNAMES.has(host)) return true;
  if (host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return true;
  }
  if (host === "0" || host === "0.0.0.0") return true;

  const ipv4 = parseIpv4(host);
  if (ipv4 && isPrivateOrReservedIpv4(ipv4)) return true;
  if (isIpv6Literal(host) && isBlockedIpv6(host)) return true;

  return false;
}

/**
 * Validate a user-supplied URL before storing it or fetching it server-side.
 */
export function assertSafeHttpUrl(
  raw: string,
  purpose: SafeUrlPurpose = "media",
): SafeUrlResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, code: "empty_url", message: "URL is required." };
  }
  if (trimmed.length > 2048) {
    return { ok: false, code: "url_too_long", message: "URL exceeds 2048 characters." };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, code: "invalid_url", message: "URL could not be parsed." };
  }

  const protocol = url.protocol.toLowerCase();
  if (protocol !== "https:" && protocol !== "http:") {
    return {
      ok: false,
      code: "invalid_scheme",
      message: "Only http: and https: URLs are allowed.",
    };
  }

  if (purpose === "media" && protocol !== "https:") {
    return {
      ok: false,
      code: "https_required",
      message: "Media URLs must use HTTPS so Meta can fetch them.",
    };
  }

  if (purpose === "webhook" && protocol !== "https:") {
    const host = url.hostname.toLowerCase();
    const allowLocalHttp =
      host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
    if (!allowLocalHttp) {
      return {
        ok: false,
        code: "https_required",
        message: "Webhook URLs must use HTTPS (http://localhost is allowed for local testing).",
      };
    }
  }

  if (url.username || url.password) {
    return {
      ok: false,
      code: "credentials_in_url",
      message: "URLs must not include username or password.",
    };
  }

  if (!url.hostname) {
    return { ok: false, code: "missing_host", message: "URL must include a hostname." };
  }

  // Media URLs are fetched by Meta (external). Still reject private literals so
  // we never store obviously non-public targets. Webhook URLs are fetched by us.
  if (purpose === "webhook") {
    const host = url.hostname.toLowerCase();
    const isLocalDev =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "[::1]" ||
      host === "::1";
    if (!isLocalDev && hostnameLooksInternal(url.hostname)) {
      return {
        ok: false,
        code: "private_or_reserved_host",
        message: "Webhook URL host resolves to a private or reserved address.",
      };
    }
  } else if (hostnameLooksInternal(url.hostname)) {
    return {
      ok: false,
      code: "private_or_reserved_host",
      message: "Media URL host must be a public HTTPS hostname (not localhost/private IP).",
    };
  }

  return { ok: true, url, normalized: url.toString() };
}

export type SafeMediaUrlsResult =
  | { ok: true }
  | { ok: false; code: string; message: string };

export function assertSafeMediaUrls(urls: string[] | undefined | null): SafeMediaUrlsResult {
  if (!urls?.length) return { ok: true };
  for (const raw of urls) {
    const result = assertSafeHttpUrl(raw, "media");
    if (!result.ok) return { ok: false, code: result.code, message: result.message };
  }
  return { ok: true };
}

export function assertSafeWebhookUrl(raw: string): SafeUrlResult {
  return assertSafeHttpUrl(raw, "webhook");
}
