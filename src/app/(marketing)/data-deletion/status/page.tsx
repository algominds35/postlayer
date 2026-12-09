import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const metadata = createMetadata({
  title: "Data deletion status",
  description: "Check the status of a Meta data deletion request.",
  path: "/data-deletion/status",
});

async function StatusBody({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  await connection();
  const { code } = await searchParams;

  let statusLabel = "Unknown";
  let detail =
    "Provide a confirmation code from your Meta data deletion response.";
  let found = false;

  if (code && getSupabaseEnv().hasServiceRole) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("data_deletion_requests")
        .select("status, status_detail, confirmation_code, created_at, completed_at")
        .eq("confirmation_code", code)
        .maybeSingle();

      if (data) {
        found = true;
        statusLabel = data.status;
        detail =
          data.status_detail ||
          "Your deletion request was received.";
      } else {
        detail = "No deletion request matches that confirmation code.";
      }
    } catch {
      detail =
        "Could not look up deletion status. Ensure SUPABASE_SERVICE_ROLE_KEY is configured.";
    }
  } else if (code && !getSupabaseEnv().hasServiceRole) {
    detail =
      "Status lookup requires SUPABASE_SERVICE_ROLE_KEY on the server.";
  }

  return (
    <div className="max-w-xl space-y-4 text-sm text-[var(--muted-foreground)]">
      {code ? (
        <p>
          Confirmation code:{" "}
          <span className="font-[family-name:var(--font-mono)] text-[var(--foreground)]">
            {code}
          </span>
        </p>
      ) : null}
      <p>
        Status:{" "}
        <span className="text-[var(--foreground)]">
          {found ? statusLabel : code ? "not found" : "awaiting code"}
        </span>
      </p>
      <p>{detail}</p>
    </div>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  return (
    <PageShell
      eyebrow="Privacy"
      title="Data deletion status"
      description="Track Meta platform data deletion requests initiated from Facebook Apps and Websites settings."
    >
      <Suspense
        fallback={
          <p className="text-sm text-[var(--muted-foreground)]">Loading status…</p>
        }
      >
        <StatusBody searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
