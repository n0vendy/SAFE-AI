import type { Bar, Pair } from "@/lib/impactData";

function DataTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="table-view">
      <summary>View as table</summary>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r[0])}>
                {r.map((c, i) => (
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

const pct = (v: number) => `${v.toFixed(1).replace(/\.0$/, "")}%`;

/** Single-series horizontal bars on a fixed 0–100% scale. */
export function PercentBars({ data, valueLabel }: { data: Bar[]; valueLabel: string }) {
  return (
    <div className="chart">
      <div className="hbars">
        {data.map((d) => (
          <div key={d.label} className="hbar-group">
            <div className="hbar-label">{d.label}</div>
            <div className="hbar-row" title={`${d.label}: ${pct(d.value)} (${d.detail})`}>
              <div className="hbar hbar-latest" style={{ width: `${d.value}%` }} />
              <span className="hbar-value">
                {pct(d.value)} <span className="muted">· {d.detail}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
      <DataTable head={["", valueLabel, "Count"]} rows={data.map((d) => [d.label, pct(d.value), d.detail])} />
    </div>
  );
}

/** Two-series horizontal bars on a fixed 0–100% scale, per category. */
export function ComparePercentBars({ data, labels }: { data: Pair[]; labels: { a: string; b: string } }) {
  return (
    <div className="chart">
      <div className="legend">
        <span>
          <i className="swatch swatch-baseline" /> {labels.a}
        </span>
        <span>
          <i className="swatch swatch-latest" /> {labels.b}
        </span>
      </div>
      <div className="hbars">
        {data.map((d) => (
          <div key={d.label} className="hbar-group">
            <div className="hbar-label">{d.label}</div>
            {(["a", "b"] as const).map((k) => {
              const detail = k === "a" ? d.aDetail : d.bDetail;
              return (
                <div key={k} className="hbar-row" title={`${d.label} — ${labels[k]}: ${pct(d[k])}${detail ? ` (${detail})` : ""}`}>
                  <div className={`hbar ${k === "a" ? "hbar-baseline" : "hbar-latest"}`} style={{ width: `${d[k]}%` }} />
                  <span className="hbar-value">
                    {pct(d[k])}
                    {detail && <span className="muted"> · {detail}</span>}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <DataTable head={["", labels.a, labels.b]} rows={data.map((d) => [d.label, pct(d.a), pct(d.b)])} />
    </div>
  );
}
