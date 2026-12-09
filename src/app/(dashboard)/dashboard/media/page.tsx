import { MEDIA_REQUIREMENTS, getS3Env, s3ConfigErrorMessage } from "@/lib/storage/s3";
import { Badge } from "@/components/ui/badge";

export default function MediaPage() {
  const s3 = getS3Env();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Media Library
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          S3-compatible upload scaffolding for Instagram/Facebook image publishing.
        </p>
      </div>

      <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-8">
        <Badge>{s3.isConfigured ? "Credentials present" : "Not configured"}</Badge>
        <p className="mt-4 text-sm text-[var(--muted-foreground)]">
          {s3.isConfigured
            ? "S3 env vars are set, but SigV4 presigned PUT is not implemented yet — uploads will not fake success."
            : s3ConfigErrorMessage()}
        </p>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">
          Endpoint: <code className="font-[family-name:var(--font-mono)]">{s3.endpoint || "—"}</code>
          {" · "}
          Bucket: <code className="font-[family-name:var(--font-mono)]">{s3.bucket || "—"}</code>
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg tracking-tight">
            Instagram image
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--muted-foreground)]">
            <li>Formats: {MEDIA_REQUIREMENTS.instagramImage.formats.join(", ")}</li>
            <li>Max size: {MEDIA_REQUIREMENTS.instagramImage.maxBytes / (1024 * 1024)} MB</li>
            {MEDIA_REQUIREMENTS.instagramImage.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg tracking-tight">
            Facebook Page image
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--muted-foreground)]">
            <li>Formats: {MEDIA_REQUIREMENTS.facebookPageImage.formats.join(", ")}</li>
            <li>Max size: {MEDIA_REQUIREMENTS.facebookPageImage.maxBytes / (1024 * 1024)} MB</li>
            {MEDIA_REQUIREMENTS.facebookPageImage.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
