import { z } from "zod";

/** Mirrors POST /api/v1/posts create body (client-safe copy for the free tool). */
export const publishPayloadSchema = z.object({
  socialAccountIds: z.array(z.string().uuid()).min(1).max(20),
  text: z.string().max(5000).optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
  scheduledAt: z.string().datetime({ offset: true }).optional(),
});

export type PublishPayload = z.infer<typeof publishPayloadSchema>;

export type PayloadIssue = {
  path: string;
  message: string;
};

export type PayloadValidationResult =
  | { ok: true; data: PublishPayload; warnings: string[] }
  | { ok: false; issues: PayloadIssue[]; warnings: string[] };

const EXAMPLE_UUID = "00000000-0000-4000-8000-000000000001";

export const EXAMPLE_PUBLISH_PAYLOAD: PublishPayload = {
  socialAccountIds: [EXAMPLE_UUID],
  text: "Ship once. Publish everywhere.",
  mediaUrls: ["https://cdn.example.com/image.jpg"],
};

function warningsFor(data: PublishPayload): string[] {
  const warnings: string[] = [];
  if (!data.text && (!data.mediaUrls || data.mediaUrls.length === 0)) {
    warnings.push(
      "Payload has neither text nor mediaUrls — most networks require at least one.",
    );
  }
  if (data.scheduledAt) {
    const when = Date.parse(data.scheduledAt);
    if (!Number.isNaN(when) && when <= Date.now()) {
      warnings.push("scheduledAt is not in the future relative to now.");
    }
  }
  if (data.mediaUrls?.some((u) => u.includes("example.com"))) {
    warnings.push(
      "example.com media URLs are for illustration — use publicly reachable HTTPS media in production.",
    );
  }
  return warnings;
}

export function validatePublishPayload(raw: unknown): PayloadValidationResult {
  const parsed = publishPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.length ? issue.path.join(".") : "(root)",
        message: issue.message,
      })),
      warnings: [],
    };
  }
  return {
    ok: true,
    data: parsed.data,
    warnings: warningsFor(parsed.data),
  };
}

export function parseAndValidatePublishJson(
  text: string,
): PayloadValidationResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    return {
      ok: false,
      issues: [{ path: "(root)", message: "Invalid JSON" }],
      warnings: [],
    };
  }
  return validatePublishPayload(raw);
}
