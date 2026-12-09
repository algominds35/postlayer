import { NextResponse } from "next/server";
import { getMetaEnv } from "@/lib/meta/env";
import { getS3Env } from "@/lib/storage/s3";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";

/** Public health — no auth, no secrets. */
export async function GET() {
  const supabase = getSupabaseEnv();
  return NextResponse.json({
    success: true,
    service: "postlayer",
    version: "v1",
    time: new Date().toISOString(),
    checks: {
      supabase: supabase.isConfigured,
      serviceRole: supabase.hasServiceRole,
      tokenEncryption: isTokenEncryptionConfigured(),
      meta: getMetaEnv().isConfigured,
      s3: getS3Env().isConfigured,
    },
  });
}
