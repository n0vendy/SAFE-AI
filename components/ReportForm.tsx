"use client";

import { useState } from "react";
import {
  type Answers,
  type Question,
  INTRO,
  OFFICIAL_PROCEDURE,
  OTHER,
  SUPPORT_CONTACT,
  isAnswered,
  isVisible,
  quickSections,
  sections as fullSections,
} from "@/lib/survey";

type Mode = "quick" | "full";
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; receipt: string } | { kind: "error"; message: string };

export default function ReportForm() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [other, setOther] = useState<Record<string, string>>({});
  const [missing, setMissing] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // Receipt of a quick report that the person is now adding details to.
  const [followUpOf, setFollowUpOf] = useState<string | null>(null);

  const sections = mode === "quick" ? quickSections : fullSections;
  const section = sections[step];
  const isLast = step === sections.length - 1;
  const set = (id: string, value: Answers[string]) => {
    setAnswers((a) => ({ ...a, [id]: value }));
    setMissing((m) => m.filter((x) => x !== id));
  };

  function scrollToTop() {
    document.getElementById("report-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function goTo(next: number) {
    setMissing([]);
    setStep(next);
    scrollToTop();
  }

  function start(m: Mode) {
    setMode(m);
    goTo(0);
  }

  function reset() {
    setMode(null);
    setStep(0);
    setAnswers({});
    setOther({});
    setMissing([]);
    setFollowUpOf(null);
    setStatus({ kind: "idle" });
  }

  function unansweredRequired(qs: Question[]) {
    return qs.filter((q) => q.required && isVisible(q, answers) && !isAnswered(answers[q.id], other[q.id] ?? "")).map((q) => q.id);
  }

  async function submit() {
    // Required questions in skipped-over steps still need an answer.
    const firstGap = sections.findIndex((s) => unansweredRequired(s.questions).length > 0);
    if (firstGap !== -1) {
      setStep(firstGap);
      setMissing(unansweredRequired(sections[firstGap].questions));
      scrollToTop();
      return;
    }

    setStatus({ kind: "sending" });
    // Drop answers to questions that ended up hidden, and fold "Other" text in.
    const payload: Answers = {};
    for (const q of sections.flatMap((s) => s.questions)) {
      if (!isVisible(q, answers)) continue;
      const value = answers[q.id];
      if (!isAnswered(value)) continue;
      payload[q.id] = value!;
      if (other[q.id]?.trim()) payload[`${q.id}_other`] = other[q.id].trim();
    }
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payload, mode, followUpOf }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setStatus({ kind: "done", receipt: data.receipt });
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  if (status.kind === "done") {
    return (
      <div className="form-card done" role="status">
        <h2>Thank you. Your report has been received.</h2>
        <p>If you need support now, contact: {SUPPORT_CONTACT}.</p>
        <p>To report officially to your employer: {OFFICIAL_PROCEDURE}.</p>
        <p className="muted small">
          Anonymous reference: <code>{status.receipt}</code>. It isn&rsquo;t linked to you — it only lets you mention this report later if you
          choose to.
        </p>
        <div className="actions">
          {mode === "quick" && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setFollowUpOf(status.receipt);
                setStatus({ kind: "idle" });
                start("full");
              }}
            >
              Add details
            </button>
          )}
          <button className="btn btn-ghost" onClick={reset}>
            Submit another report
          </button>
        </div>
      </div>
    );
  }

  if (mode === null) {
    return (
      <div id="report-form" className="form-card">
        <p className="lead">{INTRO}</p>
        <div className="mode-choice">
          <button type="button" className="mode-option" onClick={() => start("full")}>
            <strong>Full report</strong>
            <span className="muted">About 2 minutes, mostly tap-to-answer.</span>
          </button>
          <button type="button" className="mode-option" onClick={() => start("quick")}>
            <strong>Quick report</strong>
            <span className="muted">30 seconds, 3 questions. You can add details afterwards.</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      id="report-form"
      className="form-card"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const gaps = unansweredRequired(section.questions);
        if (gaps.length) {
          setMissing(gaps);
          document.getElementById(`q-${gaps[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        if (isLast) submit();
        else goTo(step + 1);
      }}
    >
      {sections.length > 1 && (
        <div className="progress" aria-label={`Step ${step + 1} of ${sections.length}`}>
          {sections.map((s, i) => (
            <button
              type="button"
              key={s.id}
              className={i === step ? "progress-step current" : i < step ? "progress-step complete" : "progress-step"}
              onClick={() => goTo(i)}
            >
              <span className="progress-dot">{i + 1}</span>
              <span className="progress-label">{s.title}</span>
            </button>
          ))}
        </div>
      )}

      <h2>{section.title}</h2>
      {section.intro && <p className="muted">{section.intro}</p>}
      {followUpOf && step === 0 && (
        <p className="muted small">
          Adding details to report <code>{followUpOf}</code>. Your earlier answers are filled in.
        </p>
      )}

      {section.questions
        .filter((q) => isVisible(q, answers))
        .map((q) => (
          <QuestionField
            key={q.id}
            q={q}
            value={answers[q.id]}
            onChange={(v) => set(q.id, v)}
            other={other[q.id] ?? ""}
            onOther={(v) => {
              setOther((o) => ({ ...o, [q.id]: v }));
              setMissing((m) => m.filter((x) => x !== q.id));
            }}
            invalid={missing.includes(q.id)}
          />
        ))}

      {status.kind === "error" && (
        <p className="form-error" role="alert">
          {status.message}
        </p>
      )}

      <div className="form-nav">
        {step > 0 ? (
          <button type="button" className="btn btn-ghost" onClick={() => goTo(step - 1)}>
            Back
          </button>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => (followUpOf ? reset() : setMode(null))}>
            {followUpOf ? "Cancel" : "Back"}
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={status.kind === "sending"}>
          {isLast ? (status.kind === "sending" ? "Sending…" : "Submit report") : "Continue"}
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  q: Question;
  value: Answers[string] | undefined;
  onChange: (v: Answers[string]) => void;
  other: string;
  onOther: (v: string) => void;
  invalid: boolean;
};

function Label({ q }: { q: Question }) {
  return (
    <>
      {q.label}
      {q.required && <span className="required-tag">Required</span>}
    </>
  );
}

function QuestionField({ q, value, onChange, other, onOther, invalid }: FieldProps) {
  const cls = invalid ? "question invalid" : "question";
  const error = invalid && (
    <p className="field-error" role="alert">
      Please answer this question{value === OTHER || (Array.isArray(value) && value.includes(OTHER)) ? " (or specify “Other”)" : ""}.
    </p>
  );

  if (q.type === "text") {
    return (
      <div className={cls} id={`q-${q.id}`}>
        <label className="question-label" htmlFor={q.id}>
          <Label q={q} />
        </label>
        {q.help && <p className="help">{q.help}</p>}
        {q.short ? (
          <input
            className="other-input"
            id={q.id}
            maxLength={200}
            placeholder={q.placeholder}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <textarea
            id={q.id}
            rows={4}
            maxLength={2000}
            placeholder={q.placeholder}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
        {error}
      </div>
    );
  }

  if (q.type === "when") {
    const v = (value as Record<string, string>) ?? {};
    const today = new Date().toISOString().slice(0, 10);
    return (
      <fieldset className={cls} id={`q-${q.id}`}>
        <legend className="question-label">
          <Label q={q} />
        </legend>
        <input
          type="date"
          className="other-input date-input"
          aria-label="Date"
          max={today}
          value={v.date ?? ""}
          onChange={(e) => onChange({ ...v, date: e.target.value })}
        />
        <div className="matrix-options when-shifts">
          {q.shifts.map((opt) => (
            <label key={opt} className={v.shift === opt ? "chip selected" : "chip"}>
              <input type="radio" name={`${q.id}-shift`} checked={v.shift === opt} onChange={() => onChange({ ...v, shift: opt })} />
              {opt}
            </label>
          ))}
        </div>
        {error}
      </fieldset>
    );
  }

  const options = q.other ? [...q.options, OTHER] : q.options;

  if (q.type === "single") {
    return (
      <fieldset className={cls} id={`q-${q.id}`}>
        <legend className="question-label">
          <Label q={q} />
        </legend>
        {q.help && <p className="help">{q.help}</p>}
        <div className="options">
          {options.map((opt) => (
            <label key={opt} className={value === opt ? "option selected" : "option"}>
              <input type="radio" name={q.id} checked={value === opt} onChange={() => onChange(opt)} />
              {opt}
            </label>
          ))}
        </div>
        {value === OTHER && <OtherInput id={q.id} value={other} onChange={onOther} />}
        {error}
      </fieldset>
    );
  }

  const selected = (value as string[]) ?? [];
  const atMax = q.max !== undefined && selected.length >= q.max;
  function toggle(opt: string) {
    if (selected.includes(opt)) return onChange(selected.filter((s) => s !== opt));
    if (q.type !== "multi") return;
    if (q.exclusive?.includes(opt)) return onChange([opt]);
    onChange([...selected.filter((s) => !q.exclusive?.includes(s)), opt]);
  }

  return (
    <fieldset className={cls} id={`q-${q.id}`}>
      <legend className="question-label">
        <Label q={q} />
      </legend>
      {q.help && <p className="help">{q.help}</p>}
      <div className="options">
        {options.map((opt) => {
          const checked = selected.includes(opt);
          return (
            <label key={opt} className={checked ? "option selected" : atMax ? "option disabled" : "option"}>
              <input type="checkbox" checked={checked} disabled={!checked && atMax} onChange={() => toggle(opt)} />
              {opt}
            </label>
          );
        })}
      </div>
      {selected.includes(OTHER) && <OtherInput id={q.id} value={other} onChange={onOther} />}
      {error}
    </fieldset>
  );
}

function OtherInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <input
      className="other-input"
      aria-label="Please specify"
      placeholder="Please specify (no names)"
      maxLength={200}
      id={`${id}-other`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
