/**
 * S3-compatible media upload scaffolding.
 * Does not invent successful uploads when credentials are missing.
 */

export type S3Env = {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
  isConfigured: boolean;
};

export type MediaRequirements = {
  instagramImage: {
    formats: string[];
    maxBytes: number;
    notes: string[];
  };
  facebookPageImage: {
    formats: string[];
    maxBytes: number;
    notes: string[];
  };
};

export const MEDIA_REQUIREMENTS: MediaRequirements = {
  instagramImage: {
    formats: ["image/jpeg", "image/jpg"],
    maxBytes: 8 * 1024 * 1024,
    notes: [
      "Must be publicly reachable over HTTPS when Meta fetches image_url.",
      "JPEG recommended; follow Meta aspect ratio guidelines for feed images.",
      "Container must reach FINISHED status before media_publish.",
    ],
  },
  facebookPageImage: {
    formats: ["image/jpeg", "image/png", "image/gif"],
    maxBytes: 10 * 1024 * 1024,
    notes: [
      "Publish via Page photos edge with a Page access token.",
      "URL must be fetchable by Meta servers.",
    ],
  },
};

export function getS3Env(): S3Env {
  const endpoint = process.env.S3_ENDPOINT?.trim() ?? "";
  const region = process.env.S3_REGION?.trim() ?? "auto";
  const bucket = process.env.S3_BUCKET?.trim() ?? "";
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim() ?? "";
  const publicBaseUrl =
    process.env.S3_PUBLIC_BASE_URL?.trim() ||
    (endpoint && bucket ? `${endpoint.replace(/\/$/, "")}/${bucket}` : "");

  return {
    endpoint,
    region,
    bucket,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl,
    isConfigured: Boolean(
      endpoint && bucket && accessKeyId && secretAccessKey,
    ),
  };
}

export function s3ConfigErrorMessage() {
  return "S3-compatible storage is not configured. Set S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, and optionally S3_PUBLIC_BASE_URL.";
}

export type PresignUploadInput = {
  workspaceId: string;
  filename: string;
  contentType: string;
  byteSize: number;
};

export type PresignUploadResult =
  | {
      ok: true;
      storageKey: string;
      uploadUrl: string;
      publicUrl: string;
      headers: Record<string, string>;
      note: string;
    }
  | { ok: false; errorCode: string; errorMessage: string };

/**
 * Scaffolding: validates config + object key shape. Real AWS SigV4 presigning
 * lands when S3 credentials are present and a signer dependency is added.
 * Until then, returns a clear configuration / not-implemented error — never fake success.
 */
export function buildMediaObjectKey(workspaceId: string, filename: string) {
  const safe = filename.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 120);
  const stamp = Date.now();
  return `workspaces/${workspaceId}/${stamp}-${safe}`;
}

export async function createPresignedUpload(
  input: PresignUploadInput,
): Promise<PresignUploadResult> {
  const env = getS3Env();
  if (!env.isConfigured) {
    return {
      ok: false,
      errorCode: "s3_not_configured",
      errorMessage: s3ConfigErrorMessage(),
    };
  }

  const allowed = [
    ...MEDIA_REQUIREMENTS.instagramImage.formats,
    ...MEDIA_REQUIREMENTS.facebookPageImage.formats,
  ];
  if (!allowed.includes(input.contentType)) {
    return {
      ok: false,
      errorCode: "unsupported_content_type",
      errorMessage: `Unsupported content type ${input.contentType}. Allowed: ${[...new Set(allowed)].join(", ")}`,
    };
  }

  const maxBytes = Math.max(
    MEDIA_REQUIREMENTS.instagramImage.maxBytes,
    MEDIA_REQUIREMENTS.facebookPageImage.maxBytes,
  );
  if (input.byteSize <= 0 || input.byteSize > maxBytes) {
    return {
      ok: false,
      errorCode: "invalid_byte_size",
      errorMessage: `File size must be between 1 and ${maxBytes} bytes.`,
    };
  }

  const storageKey = buildMediaObjectKey(input.workspaceId, input.filename);
  // Honest stub: SigV4 presign not wired without AWS SDK. Callers must not treat this as success.
  return {
    ok: false,
    errorCode: "s3_presign_not_implemented",
    errorMessage:
      "S3 credentials are present but SigV4 presigned PUT is not implemented yet. Object key would be: " +
      storageKey +
      ". Add an S3 signer (e.g. @aws-sdk/s3-request-presigner) before enabling uploads.",
  };
}

export function publicUrlForKey(storageKey: string) {
  const env = getS3Env();
  if (!env.publicBaseUrl) {
    throw new Error(s3ConfigErrorMessage());
  }
  return `${env.publicBaseUrl.replace(/\/$/, "")}/${storageKey}`;
}
