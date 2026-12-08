import { OTHER, allQuestions, type Answers, type Question } from "@/lib/survey";

export const MAX_TEXT_LENGTH = 2000; // matches the textarea maxLength in ReportForm
export const MAX_SHORT_TEXT_LENGTH = 200; // matches the one-line input maxLength
export const MAX_OTHER_LENGTH = 200; // matches the "Other" input maxLength

const QUESTIONS: Question[] = allQuestions;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const INVALID = { error: "Invalid report." } as const;

type Result = { answers: Answers } | { error: string };

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function allowedOptions(q: { options: string[]; other?: boolean }) {
  return new Set(q.other ? [...q.options, OTHER] : q.options);
}

/** The cleaned value, undefined if empty (skip), or null if invalid. */
function checkValue(q: Question, v: unknown): Answers[string] | undefined | null {
  switch (q.type) {
    case "single":
      return typeof v === "string" && allowedOptions(q).has(v) ? v : null;

    case "multi": {
      if (!Array.isArray(v) || !v.every((x) => typeof x === "string")) return null;
      const picks = [...new Set(v as string[])];
      if (picks.length === 0) return undefined;
      const allowed = allowedOptions(q);
      if (!picks.every((p) => allowed.has(p))) return null;
      if (q.max !== undefined && picks.length > q.max) return null;
      if (picks.length > 1 && picks.some((p) => q.exclusive?.includes(p))) return null;
      return picks;
    }

    case "when": {
      if (!isPlainObject(v)) return null;
      const { date, shift, ...rest } = v;
      if (Object.keys(rest).length) return null;
      const out: Record<string, string> = {};
      if (date !== undefined && date !== "") {
        if (typeof date !== "string" || !DATE.test(date) || Number.isNaN(Date.parse(date))) return null;
        out.date = date;
      }
      if (shift !== undefined && shift !== "") {
        if (typeof shift !== "string" || !q.shifts.includes(shift)) return null;
        out.shift = shift;
      }
      return Object.keys(out).length ? out : undefined;
    }

    case "text": {
      if (typeof v !== "string") return null;
      const text = v.trim();
      if (text.length > (q.short ? MAX_SHORT_TEXT_LENGTH : MAX_TEXT_LENGTH)) return null;
      return text || undefined;
    }
  }
}

export function validateAnswers(input: Record<string, unknown>): Result {
  const clean: Answers = {};

  for (const q of QUESTIONS) {
    const value = input[q.id];
    if (value === undefined || value === null) continue;

    const checked = checkValue(q, value);
    if (checked === null) return INVALID;
    if (checked === undefined) continue;
    clean[q.id] = checked;

    // Keep "Other" text only if "Other" was actually chosen.
    const otherKey = `${q.id}_other`;
    const otherText = input[otherKey];
    const choseOther = checked === OTHER || (Array.isArray(checked) && checked.includes(OTHER));
    if (choseOther && typeof otherText === "string" && otherText.trim()) {
      if (otherText.trim().length > MAX_OTHER_LENGTH) return INVALID;
      clean[otherKey] = otherText.trim();
    }
  }

  // Drop answers to questions that would have been hidden (showIf).
  for (const q of QUESTIONS) {
    if (q.showIf && !q.showIf(clean)) {
      delete clean[q.id];
      delete clean[`${q.id}_other`];
    }
  }

  return { answers: clean };
}