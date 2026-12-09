import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";
import { writeAuditEvent } from "@/lib/security/audit";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { parseSignedRequest } from "@/lib/meta/signed-request";

/**
 * Meta deauthorize callback.
 * Configure this URL in the Meta App Dashboard → Facebook Login → Settings.
 */
export async function POST(request: Request) {
  const meta = getMetaEnv();
  if (!meta.isConfigured) {
    return NextResponse.json({ error: metaConfigErrorMessage() }, { status: 503 });
  }

  if (!getSupabaseEnv().hasServiceRole) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required for deauthorize handling" },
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

  const admin = createAdminClient();
  const { error } = await admin
    .from("social_accounts")
    .update({
      status: "disconnected",
      access_token_encrypted: null,
      refresh_token_encrypted: null,
      updated_at: new Date().toISOString(),
    })
    .eq("meta_user_id", payload.user_id);

  if (error) {
    return NextResponse.json({ error: "Failed to revoke tokens" }, { status: 500 });
  }

  await writeAuditEvent(admin, {
    workspaceId: null,
    action: "meta.deauthorize",
    resourceType: "meta_user",
    resourceId: payload.user_id,
    details: { revoked: true },
  });

  return NextResponse.json({ ok: true });
}
