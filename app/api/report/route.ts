import { getSql } from "@/lib/db";
import { isRateLimited } from "@/lib/rateLimit";
import { validateAnswers } from "@/lib/validate";

const MAX_BODY_BYTES = 20_000;

function makeReceipt() {
  return `SAFE-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return Response.json({ error: "Report is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid report." }, { status: 400 });
  }

  const answers = (body as { answers?: unknown })?.answers;
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return Response.json({ error: "Invalid report." }, { status: 400 });
  }

  // Check every answer against the survey; unknown fields are dropped.
  const result = validateAnswers(answers as Record<string, unknown>);
  if ("error" in result) return Response.json({ error: result.error }, { status: 400 });
  if (Object.keys(result.answers).length === 0) {
    return Response.json({ error: "Please answer at least one question before submitting." }, { status: 400 });
  }

  const sql = getSql();
  if (!sql) {
    console.error("Report not stored: DATABASE_URL is not set.");
    return Response.json({ error: "Reports can't be received right now. Please try again later." }, { status: 503 });
  }

  if (await isRateLimited(sql, request)) {
    return Response.json({ error: "Too many reports from this network. Please try again later." }, { status: 429 });
  }

  // Coarse month only: no IP, no exact timestamp, no user agent.
  const month = new Date().toISOString().slice(0, 7);

  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const receipt = makeReceipt();
      const rows = await sql`
        insert into reports (receipt, month, answers)
        values (${receipt}, ${month}, ${JSON.stringify(result.answers)}::jsonb)
        on conflict (receipt) do nothing
        returning receipt`;
      if (rows.length) return Response.json({ ok: true, receipt });
    }
    throw new Error("receipt collision");
  } catch (err) {
    // Log only an error code, never the error text, which could contain answers.
    console.error("Failed to store report:", (err as { code?: string }).code ?? "unknown");
    return Response.json({ error: "Your report couldn't be saved. Please try again." }, { status: 500 });
  }
}
