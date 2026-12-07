import type { Metadata } from "next";
import Link from "next/link";
import { CompareBars, LineChart, SimpleBars } from "@/components/Charts";
import * as sample from "@/lib/impactData";
import { MIN_GROUP, getImpactStats, type ImpactStats } from "@/lib/stats";

export const metadata: Metadata = { title: "Staff impact" };

type Point = { period: string; value: number };
type Stat = { label: string; value: string; note: string };

function NotEnough() {
  return <p className="muted small">Not enough reports yet to show this.</p>;
}

function Trend({ data, label }: { data: Point[]; label: string }) {
  return data.length >= 2 ? <LineChart data={data} label={label} /> : <NotEnough />;
}

function trendStat(label: string, data: Point[]): Stat {
  const last = data.at(-1);
  if (!last) return { label, value: "—", note: "not enough reports yet" };
  const first = data[0];
  return {
    label,
    value: `${last.value}%`,
    note: data.length > 1 ? `${last.period}, from ${first.value}% in ${first.period}` : last.period,
  };
}

function liveHeadline(s: ImpactStats): Stat[] {
  const physical = s.exposure.find((e) => e.type === "Physical aggression");
  return [
    { label: "Reports submitted", value: s.total.toLocaleString("en-US"), note: `since ${s.since}` },
    trendStat("Staff who feel safe at work", s.feelSafe),
    trendStat("Staff who reported their incidents", s.reportedShare),
    physical
      ? {
          label: "Faced physical aggression",
          value: `${physical.latest}%`,
          note: `past 6 months (${s.latestPeriod}), vs ${physical.baseline}% in ${s.baselinePeriod}`,
        }
      : { label: "Faced physical aggression", value: "—", note: "not enough reports yet" },
  ];
}

export default async function ImpactPage() {
  const stats = await getImpactStats();
  const headline = stats ? liveHeadline(stats) : sample.headline;
  const showOutcomes = !stats || !sample.SAMPLE_DATA;

  return (
    <section className="section page-top">
      <div className="container">
        <p className="eyebrow">Staff impact</p>
        <h1>What changes when staff can speak up safely</h1>
        <p className="lead">
          How SAFE.AI affects incident exposure, staff confidence and reporting across our pilot facilities. All figures are pooled — no
          individual or unit can be identified.
        </p>

        {stats ? (
          <p className="muted small">
            Updated hourly. Any group with fewer than {MIN_GROUP} reports is left out so no one can be singled out.
          </p>
        ) : (
          sample.SAMPLE_DATA && (
            <div className="notice">
              <strong>Sample data.</strong> These figures are placeholders for layout and testing only. They are not real results.
            </div>
          )
        )}

        <div className="stats">
          {headline.map((s) => (
            <div key={s.label} className="stat">
              <span className="stat-label">{s.label}</span>
              <strong className="stat-value">{s.value}</strong>
              <span className="stat-note">{s.note}</span>
            </div>
          ))}
        </div>

        <div className="chart-grid">
          <figure className="chart-card">
            <figcaption>
              <h3>Staff who feel safe at work</h3>
              <p className="muted small">Share agreeing with &ldquo;I feel safe at work,&rdquo; by quarter</p>
            </figcaption>
            <Trend data={stats ? stats.feelSafe : sample.feelSafe} label="Feel safe at work" />
          </figure>

          <figure className="chart-card">
            <figcaption>
              <h3>Incidents are reported, not absorbed</h3>
              <p className="muted small">
                {stats
                  ? "Share of staff with incidents who reported some or all of them, by quarter"
                  : "Share of experienced incidents that were reported, by quarter"}
              </p>
            </figcaption>
            <Trend data={stats ? stats.reportedShare : sample.reportingRate} label="Incidents reported" />
          </figure>

          <figure className="chart-card">
            <figcaption>
              <h3>Incident exposure</h3>
              <p className="muted small">
                {stats
                  ? "Share of staff who experienced each type at least once in the past 6 months"
                  : "Incidents per 100 staff per quarter"}
              </p>
            </figcaption>
            {stats ? (
              stats.exposure.length ? (
                <CompareBars
                  data={stats.exposure}
                  unit="% of staff"
                  baselineLabel={`Baseline (${stats.baselinePeriod})`}
                  latestLabel={`Latest (${stats.latestPeriod})`}
                />
              ) : (
                <NotEnough />
              )
            ) : (
              <CompareBars data={sample.exposure} unit="per 100 staff" baselineLabel="Baseline (Q1 ’25)" latestLabel="Latest (Q3 ’26)" />
            )}
          </figure>

          {!stats && (
            <figure className="chart-card">
              <figcaption>
                <h3>Time to report</h3>
                <p className="muted small">Median minutes to file one report</p>
              </figcaption>
              <SimpleBars data={sample.timeToReport} highlight="SAFE.AI" unit="min" />
            </figure>
          )}
        </div>

        {showOutcomes && (
          <div className="split outcomes">
            <div>
              <p className="eyebrow">From reports to action</p>
              <h2>Changes made because staff reported</h2>
            </div>
            <ul className="checklist">
              {sample.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="center">
          <Link href="/report" className="btn btn-primary">
            Add your voice — report anonymously
          </Link>
        </div>
      </div>
    </section>
  );
}
