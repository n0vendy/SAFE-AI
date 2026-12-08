import { validateAnswers } from "@/lib/validate";

const RECEIPT = /^SAFE-[0-9A-F]{8}$/;
const MAX_BODY_BYTES = 20_000;

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return Response.json({ error: "Report is too large." }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid report." }, { status: 400 });
  }

  const { answers, mode, followUpOf } = (body ?? {}) as { answers?: unknown; mode?: unknown; followUpOf?: unknown };
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return Response.json({ error: "Invalid report." }, { status: 400 });
  }

  // Keep only fields and options the survey defines, so nothing extra (or identifying) slips through.
  const result = validateAnswers(answers as Record<string, unknown>);
  if ("error" in result) return Response.json({ error: result.error }, { status: 400 });
  const clean = result.answers;
  if (Object.keys(clean).length === 0) {
    return Response.json({ error: "Please answer at least one question before submitting." }, { status: 400 });
  }

  // Store with a coarse month only (no IP, no exact timestamp, no user agent).
  // A full report can add details to an earlier quick report via its anonymous receipt.
  const report = {
    answers: clean,
    mode: mode === "quick" ? "quick" : "full",
    followUpOf: typeof followUpOf === "string" && RECEIPT.test(followUpOf) ? followUpOf : null,
    month: new Date().toISOString().slice(0, 7),
  };
  // TODO: persist `report` to a database (e.g. Vercel Postgres / Neon). Nothing is stored yet.
  void report;

  const receipt = `SAFE-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  return Response.json({ ok: true, receipt });
}
