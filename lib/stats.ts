import { cacheLife } from "next/cache";
import { getSql } from "@/lib/db";

/** Smallest group shown anywhere on the dashboard. */
export const MIN_GROUP = 10;

const FEEL_SAFE_ROW = "I feel safe at work.";
const AGREE = new Set(["Somewhat agree", "Strongly agree"]);
const NO_INCIDENTS = "I did not experience any incidents.";
const INCIDENT_TYPES = [
  { key: "Verbal abuse or threats from patients/visitors", label: "Verbal abuse" },
  { key: "Physical aggression from patients/visitors", label: "Physical aggression" },
  { key: "Horizontal violence (bullying or intimidation from coworkers/management)", label: "Horizontal violence" },
  { key: "Sexual harassment", label: "Sexual harassment" },
];

type Row = { month: string; feel_safe: string | null; reported: string | null; frequency: Record<string, string> | null };
type Point = { period: string; value: number };

export type ImpactStats = {
  total: number;
  since: string;
  feelSafe: Point[];
  reportedShare: Point[];
  exposure: { type: string; baseline: number; latest: number }[];
  baselinePeriod: string;
  latestPeriod: string;
};

function quarterOf(month: string) {
  const [year, m] = month.split("-").map(Number);
  const q = Math.ceil(m / 3);
  return { key: `${year}-Q${q}`, label: `Q${q} '${String(year).slice(2)}` };
}

/** Percentage of answers that count as "yes", or null if fewer than MIN_GROUP answered. */
function share(values: (string | null | undefined)[], isYes: (v: string) => boolean, exclude = new Set<string>()) {
  const valid = values.filter((v): v is string => !!v && !exclude.has(v));
  return valid.length >= MIN_GROUP ? Math.round((100 * valid.filter(isYes).length) / valid.length) : null;
}

export async function getImpactStats(): Promise<ImpactStats | null> {
  "use cache";
  cacheLife("hours");

  const sql = getSql();
  if (!sql) return null;

  let rows: Row[];
  try {
    rows = (await sql`
      select month,
             answers->'attitudes'->>${FEEL_SAFE_ROW} as feel_safe,
             answers->>'reported'                    as reported,
             answers->'frequency'                    as frequency
      from reports`) as Row[];
  } catch {
    console.error("Impact stats query failed.");
    return null;
  }
  if (rows.length < MIN_GROUP) return null;

  const byQuarter = new Map<string, { label: string; rows: Row[] }>();
  for (const r of rows) {
    const q = quarterOf(r.month);
    if (!byQuarter.has(q.key)) byQuarter.set(q.key, { label: q.label, rows: [] });
    byQuarter.get(q.key)!.rows.push(r);
  }
  const quarters = [...byQuarter.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);

  const series = (pick: (rs: Row[]) => number | null): Point[] =>
    quarters.flatMap((q) => {
      const value = pick(q.rows);
      return value === null ? [] : [{ period: q.label, value }];
    });

  const feelSafe = series((rs) => share(rs.map((r) => r.feel_safe), (v) => AGREE.has(v), new Set(["Not sure"])));
  const reportedShare = series((rs) =>
    share(rs.map((r) => r.reported), (v) => v.startsWith("Yes"), new Set([NO_INCIDENTS])),
  );

  // Exposure: share of respondents who experienced each type at least once,
  // comparing the first and latest quarters that have enough answers.
  const answeredFrequency = (rs: Row[]) => rs.filter((r) => r.frequency && Object.keys(r.frequency).length).length;
  const eligible = quarters.filter((q) => answeredFrequency(q.rows) >= MIN_GROUP);
  let exposure: ImpactStats["exposure"] = [];
  let baselinePeriod = "";
  let latestPeriod = "";
  if (eligible.length >= 2) {
    const base = eligible[0];
    const latest = eligible[eligible.length - 1];
    baselinePeriod = base.label;
    latestPeriod = latest.label;
    const pct = (rs: Row[], key: string) => share(rs.map((r) => r.frequency?.[key]), (v) => v !== "Never");
    exposure = INCIDENT_TYPES.flatMap((t) => {
      const b = pct(base.rows, t.key);
      const l = pct(latest.rows, t.key);
      return b === null || l === null ? [] : [{ type: t.label, baseline: b, latest: l }];
    });
  }

  return { total: rows.length, since: quarters[0].label, feelSafe, reportedShare, exposure, baselinePeriod, latestPeriod };
}