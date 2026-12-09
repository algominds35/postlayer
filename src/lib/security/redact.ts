/**
 * Redact secrets from strings and objects before logging or persisting audit detail.
 * Never log access tokens, API keys, webhook secrets, or encryption keys.
 */

const SENSITIVE_KEY =
  /^(authorization|access[_-]?token|refresh[_-]?token|client[_-]?secret|api[_-]?key|x-api-key|token|secret|password|signed_request|TOKEN_ENCRYPTION_KEY|META_APP_SECRET|SCHEDULER_SECRET|SUPABASE_SERVICE_ROLE_KEY|S3_SECRET_ACCESS_KEY)$/i;

const BEARER_RE = /\b(Bearer\s+)([A-Za-z0-9._\-+/=]{8,})/gi;
const PL_KEY_RE = /\bpl_(?:live|test)_[A-Za-z0-9_-]{8,}\b/g;
const WHSEC_RE = /\bwhsec_[A-Za-z0-9_-]{8,}\b/g;
const EAAB_RE = /\bEAA[A-Za-z0-9]{20,}\b/g;
const HEX_LONG_RE = /\b[a-f0-9]{64}\b/gi;

export function redactToken(_token: string) {
  return "[redacted]";
}

export function redactString(input: string): string {
  return input
    .replace(BEARER_RE, "$1[redacted]")
    .replace(PL_KEY_RE, "pl_[redacted]")
    .replace(WHSEC_RE, "whsec_[redacted]")
    .replace(EAAB_RE, "[redacted-meta-token]")
    .replace(HEX_LONG_RE, "[redacted-hash-or-key]");
}

export function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[truncated]";
  if (value == null) return value;
  if (typeof value === "string") return redactString(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.map((v) => redactValue(v, depth + 1));
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY.test(k)) {
        out[k] = "[redacted]";
      } else {
        out[k] = redactValue(v, depth + 1);
      }
    }
    return out;
  }
  return String(value);
}

export function safeErrorMessage(err: unknown): string {
  if (err instanceof Error) return redactString(err.message);
  return redactString(String(err));
}
