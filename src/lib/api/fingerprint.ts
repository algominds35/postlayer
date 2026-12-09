import { createHash } from "crypto";

/** Stable content fingerprint for duplicate-post prevention within a workspace. */
export function contentFingerprint(input: {
  accountIds: string[];
  text?: string | null;
  mediaUrls?: string[] | null;
}) {
  const normalized = {
    accountIds: [...input.accountIds].sort(),
    text: (input.text ?? "").trim(),
    mediaUrls: [...(input.mediaUrls ?? [])].map((u) => u.trim()).sort(),
  };
  return createHash("sha256")
    .update(JSON.stringify(normalized))
    .digest("hex");
}

export function requestBodyHash(body: unknown) {
  return createHash("sha256")
    .update(typeof body === "string" ? body : JSON.stringify(body ?? null))
    .digest("hex");
}
