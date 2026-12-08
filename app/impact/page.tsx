import type { Metadata } from "next";
import Link from "next/link";
import { ComparePercentBars, PercentBars } from "@/components/Charts";
import {
  findings,
  headline,
  infrastructure,
  prevalence,
  reporting,
  sample,
  settingComparison,
  settings,
  staffAskFor,
} from "@/lib/impactData";

export const metadata: Metadata = { title: "Staff impact" };

export default function ImpactPage() {
  return (
    <section className="section page-top">
      <div className="container">
        <p className="eyebrow">Staff impact · Baseline survey</p>
        <h1>What staff told us</h1>
        <p className="lead">
          Before launching SAFE.AI, we surveyed {sample.respondents} healthcare workers across {sample.hospitals} hospital sites and{" "}
          {sample.hospices} hospice about aggression at work, the safeguards around them, and whether they report what happens. All figures are
          pooled — no individual can be identified.
        </p>
        <div className="notice">
          <strong>Preliminary findings.</strong> With {sample.respondents} respondents, these results show early trends but can&rsquo;t be
          generalised to a wider population with confidence. There were no doctors at the hospice, so the most reliable comparisons are within
          each site and between hospital and hospice nurses.
        </div>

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
              <h3>Incidents in the past 6 months</h3>
              <p className="muted small">
                Share of all {sample.respondents} respondents. 24.2% (8/33) experienced verbal insults more than 5 times.
              </p>
            </figcaption>
            <PercentBars data={prevalence} valueLabel="Respondents" />
          </figure>

          <figure className="chart-card">
            <figcaption>
              <h3>Most incidents go unreported</h3>
              <p className="muted small">Of the 25 staff who experienced an incident (one did not answer)</p>
            </figcaption>
            <PercentBars data={reporting} valueLabel="Staff with an incident" />
          </figure>

          <figure className="chart-card">
            <figcaption>
              <h3>Safeguards in place</h3>
              <p className="muted small">Share of all {sample.respondents} respondents who said each is available at work</p>
            </figcaption>
            <PercentBars data={infrastructure} valueLabel="Respondents" />
          </figure>

          <figure className="chart-card">
            <figcaption>
              <h3>Hospices are better equipped</h3>
              <p className="muted small">Share of staff in each setting</p>
            </figcaption>
            <ComparePercentBars data={settingComparison} labels={settings} />
          </figure>
        </div>

        <p className="eyebrow">Key findings</p>
        <h2>Patterns behind the numbers</h2>
        <div className="cards">
          {findings.map((f) => (
            <div key={f.title} className="card">
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>

        <div className="split outcomes">
          <div>
            <p className="eyebrow">In their own words</p>
            <h2>What staff in both settings asked for</h2>
            <p className="muted">
              Neither the hospitals nor the hospice have on-site security staff. Open-text answers from both settings repeatedly asked for:
            </p>
          </div>
          <ul className="checklist">
            {staffAskFor.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </div>

        <div className="center">
          <Link href="/report" className="btn btn-primary">
            Add your voice — report anonymously
          </Link>
        </div>
      </div>
    </section>
  );
}
