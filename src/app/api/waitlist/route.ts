import { NextResponse } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  normalizeWaitlistEmail,
  waitlistBodySchema,
} from "@/lib/waitlist";

async function appendLocalFallback(entry: Record<string, unknown>) {
  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(
    path.join(dir, "waitlist.jsonl"),
    `${JSON.stringify(entry)}\n`,
    "utf8",
  );
}

export async function POST(request: Request) {
  const parsed = waitlistBodySchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "invalid_body",
        message: "Provide a valid email address.",
      },
      { status: 400 },
    );
  }

  const { email, company, useCase, source } = parsed.data;
  const emailNormalized = normalizeWaitlistEmail(email);
  const row = {
    email,
    email_normalized: emailNormalized,
    company: company || null,
    use_case: useCase || null,
    source: source || "waitlist",
    metadata: {
      userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
    },
  };

  const env = getSupabaseEnv();
  if (env.hasServiceRole) {
    try {
      const supabase = createAdminClient();
      const { error } = await supabase.from("beta_waitlist").upsert(row, {
        onConflict: "email_normalized",
        ignoreDuplicates: false,
      });

      if (error) {
        // Table missing or RLS — surface clearly; still accept locally in non-prod.
        if (process.env.NODE_ENV !== "production") {
          await appendLocalFallback({
            ...row,
            persisted: "local_file",
            supabaseError: error.message,
            at: new Date().toISOString(),
          });
          return NextResponse.json({
            ok: true,
            persisted: false,
            message:
              "Accepted locally (.data/waitlist.jsonl). Apply migration 006 and Supabase service role for durable storage.",
          });
        }
        return NextResponse.json(
          {
            ok: false,
            error: "waitlist_persist_failed",
            message:
              "Could not store waitlist email. Confirm migration 006_phase6_waitlist.sql is applied.",
          },
          { status: 503 },
        );
      }

      return NextResponse.json({ ok: true, persisted: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "unknown_error";
      return NextResponse.json(
        {
          ok: false,
          error: "waitlist_unavailable",
          message,
        },
        { status: 503 },
      );
    }
  }

  // Graceful path when Supabase is not wired: accept + local file in dev.
  if (process.env.NODE_ENV !== "production") {
    await appendLocalFallback({
      ...row,
      persisted: "local_file",
      at: new Date().toISOString(),
    });
    return NextResponse.json({
      ok: true,
      persisted: false,
      message:
        "Request accepted for local/dev (.data/waitlist.jsonl). Set NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY and apply migration 006 for production persistence.",
    });
  }

  return NextResponse.json(
    {
      ok: false,
      error: "supabase_not_configured",
      message:
        "Waitlist storage requires Supabase. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then apply supabase/migrations/006_phase6_waitlist.sql.",
    },
    { status: 503 },
  );
}
