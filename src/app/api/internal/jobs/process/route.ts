import { NextResponse } from "next/server";
import { processDueJobs } from "@/lib/jobs/scheduler";

/**
 * Cron / manual worker entrypoint.
 * Auth: Authorization: Bearer ${SCHEDULER_SECRET} or x-scheduler-secret header.
 * Documented in README — jobs are durable in Postgres (`job_queue`).
 */
export async function POST(request: Request) {
  const expected = process.env.SCHEDULER_SECRET?.trim();
  if (!expected) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "scheduler_not_configured",
          message:
            "Set SCHEDULER_SECRET to enable the job processor endpoint.",
        },
      },
      { status: 503 },
    );
  }

  const header =
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    request.headers.get("x-scheduler-secret") ||
    "";

  if (header !== expected) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "unauthorized", message: "Invalid scheduler secret" },
      },
      { status: 401 },
    );
  }

  const url = new URL(request.url);
  const limit = Math.min(
    50,
    Math.max(1, Number(url.searchParams.get("limit") ?? 10) || 10),
  );

  const result = await processDueJobs({ limit });
  return NextResponse.json({ success: result.ok, ...result });
}

export async function GET(request: Request) {
  return POST(request);
}
