#!/usr/bin/env node
/**
 * Durable scheduler worker loop.
 *
 * Prerequisites:
 *   - Migrations 001–003 applied
 *   - SUPABASE_* + SCHEDULER_SECRET set (or run against a deployed app URL)
 *   - TOKEN_ENCRYPTION_KEY + Meta credentials for live publishes
 *
 * Usage:
 *   SCHEDULER_SECRET=... APP_URL=http://localhost:3000 npm run worker:scheduler
 *
 * Alternative: point Vercel Cron / system cron at
 *   POST /api/internal/jobs/process  (Authorization: Bearer $SCHEDULER_SECRET)
 *
 * Jobs are stored in Postgres `job_queue` — process restarts do not drop schedules.
 */

const appUrl = (process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
const secret = process.env.SCHEDULER_SECRET;
const intervalMs = Number(process.env.SCHEDULER_POLL_MS || 15_000);

if (!secret) {
  console.error("SCHEDULER_SECRET is required");
  process.exit(1);
}

async function tick() {
  const res = await fetch(`${appUrl}/api/internal/jobs/process?limit=10`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
  });
  const json = await res.json().catch(() => ({}));
  const stamp = new Date().toISOString();
  if (!res.ok) {
    console.error(`[${stamp}] worker error`, res.status, json);
    return;
  }
  console.log(
    `[${stamp}] processed=${json.processed ?? 0} worker=${json.workerId ?? "?"}`,
  );
}

console.log(
  `PostLayer scheduler worker → ${appUrl}/api/internal/jobs/process every ${intervalMs}ms`,
);

await tick();
setInterval(() => {
  tick().catch((err) => console.error(err));
}, intervalMs);
