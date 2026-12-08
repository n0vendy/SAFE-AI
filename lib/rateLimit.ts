import type { Sql } from "@/lib/db";

// Generous on purpose: a whole hospital often shares one public IP address.
const MAX_REPORTS_PER_HOUR = 30;

async function sha256Hex(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** True if this network has sent too many reports this hour. Fails open on errors. */
export async function isRateLimited(sql: Sql, request: Request): Promise<boolean> {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret) return false;

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const hour = Math.floor(Date.now() / 3_600_000);

  try {
    const bucket = await sha256Hex(`${secret}|${hour}|${ip}`);
    const rows = (await sql`
      insert into rate_limits (bucket, hits, expires_hour)
      values (${bucket}, 1, ${hour + 1})
      on conflict (bucket) do update set hits = rate_limits.hits + 1
      returning hits`) as { hits: number }[];

    if (Math.random() < 0.05) await sql`delete from rate_limits where expires_hour < ${hour}`;
    return rows[0].hits > MAX_REPORTS_PER_HOUR;
  } catch {
    return false;
  }
}