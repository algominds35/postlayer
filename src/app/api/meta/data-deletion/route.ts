import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";
import { writeAuditEvent } from "@/lib/security/audit";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { parseSignedRequest } from "@/lib/meta/signed-request";

/**
 * Meta data deletion request callback.
 * Configure Data Deletion Request URL in the App Dashboard.
 * Response shape: { url, confirmation_code }
 */
export async function POST(request: Request) {
  const meta = getMetaEnv();
  if (!meta.isConfigured) {
    return NextResponse.json({ error: metaConfigErrorMessage() }, { status: 503 });
  }

  if (!getSupabaseEnv().hasServiceRole) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required for data deletion handling" },
      { status: 503 },
    );
  }

  const form = await request.formData().catch(() => null);
  const signedRequest = form?.get("signed_request");
  if (typeof signedRequest !== "string" || !signedRequest) {
    return NextResponse.json({ error: "Missing signed_request" }, { status: 400 });
  }

  const payload = parseSignedRequest(signedRequest, meta.appSecret);
  if (!payload) {
    return NextResponse.json({ error: "Invalid signed_request" }, { status: 401 });
  }

  const confirmationCode = randomBytes(12).toString("hex");
  const admin = createAdminClient();

  const { error: insertError } = await admin.from("data_deletion_requests").insert({
    confirmation_code: confirmationCode,
    meta_user_id: payload.user_id,
    status: "pending",
    status_detail: "Deletion started",
  });

  if (insertError) {
    return NextResponse.json(
      { error: "Could not record deletion request (apply migration 002)." },
      { status: 500 },
    );
  }

  // Revoke Meta-linked social tokens and disconnect accounts for this app-scoped user.
  const { error: revokeError } = await admin
    .from("social_accounts")
    .update({
      status: "disconnected",
      access_token_encrypted: null,
      refresh_token_encrypted: null,
      updated_at: new Date().toISOString(),
    })
    .eq("meta_user_id", payload.user_id);

  const status = revokeError ? "failed" : "completed";
  await admin
    .from("data_deletion_requests")
    .update({
      status,
      status_detail: revokeError
        ? "Failed to clear stored Meta tokens"
        : "Stored Meta tokens cleared; connected accounts disconnected",
      completed_at: new Date().toISOString(),
    })
    .eq("confirmation_code", confirmationCode);

  const statusUrl = `${siteConfig.url.replace(/\/$/, "")}/data-deletion/status?code=${confirmationCode}`;

  await writeAuditEvent(admin, {
    workspaceId: null,
    action: "meta.data_deletion",
    resourceType: "meta_user",
    resourceId: payload.user_id,
    details: { confirmationCode, status },
  });

  return NextResponse.json({
    url: statusUrl,
    confirmation_code: confirmationCode,
  });
}
