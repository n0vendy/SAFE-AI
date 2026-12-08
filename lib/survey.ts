// SAFE Incident Report Form. The report form renders from this file.

type Base = {
  id: string;
  label: string;
  help?: string;
  required?: boolean;
  // Only show this question when the predicate holds for the current answers.
  showIf?: (answers: Answers) => boolean;
};

export type SingleQuestion = Base & { type: "single"; options: string[]; other?: boolean };
export type MultiQuestion = Base & {
  type: "multi";
  options: string[];
  other?: boolean;
  max?: number;
  // Options that clear every other choice (e.g. "Don't know").
  exclusive?: string[];
};
// A date picker plus a tap-to-answer shift choice. Value: { date, shift }.
export type WhenQuestion = Base & { type: "when"; shifts: string[] };
// `short` renders a one-line input instead of a textarea.
export type TextQuestion = Base & { type: "text"; short?: boolean; placeholder?: string };

export type Question = SingleQuestion | MultiQuestion | WhenQuestion | TextQuestion;
export type Section = { id: string; title: string; intro?: string; questions: Question[] };

// single -> string, multi -> string[], when -> { date, shift }, text -> string
export type Answers = Record<string, string | string[] | Record<string, string>>;

export const OTHER = "Other";

export const INTRO =
  "This takes about 2 minutes. You can stay anonymous. Every incident counts, including verbal abuse. Reports help improve safety at your workplace and are never used against you.";

// TODO: replace with the real contacts before launch.
export const SUPPORT_CONTACT = "[ESD / employer support contact]";
export const OFFICIAL_PROCEDURE = "[link / procedure]";

const NOT_REPORTED = "Not reported";
const WANTS_CONTACT = "Yes, please contact me";

export const sections: Section[] = [
  {
    id: "about",
    title: "About you",
    questions: [
      {
        id: "role",
        type: "single",
        label: "Your role",
        required: true,
        options: ["Nurse", "Nursing assistant", "Doctor", "Other healthcare staff", "Non-clinical staff", "Prefer not to say"],
      },
      { id: "workplace", type: "single", label: "Where do you work?", required: true, options: ["Hospital", "Hospice"], other: true },
      { id: "department", type: "text", short: true, label: "Department / ward" },
    ],
  },
  {
    id: "what",
    title: "What happened",
    questions: [
      {
        id: "when",
        type: "when",
        label: "Date and time of the incident",
        shifts: ["Day shift", "Night shift", "Weekend", "Don't remember"],
      },
      {
        id: "incidentType",
        type: "multi",
        label: "What type of incident was it?",
        help: "Select all that apply.",
        required: true,
        options: [
          "Verbal insults",
          "Threats",
          "Physical assault or attempted assault",
          "Sexual harassment",
          "Bullying or intimidation by a colleague",
          "Bullying or intimidation by a supervisor",
        ],
        other: true,
      },
      {
        id: "involved",
        type: "multi",
        label: "Who was involved?",
        help: "Select all that apply.",
        required: true,
        options: [
          "Patient",
          "Family member / visitor",
          "Doctor",
          "Nurse / nursing assistant",
          "Supervisor / management",
          "Other staff",
          "Unknown",
        ],
        exclusive: ["Unknown"],
      },
      {
        id: "place",
        type: "single",
        label: "Where did it happen?",
        options: ["Patient room", "Corridor", "Waiting area / entrance", "Nurses' station", "Outside the building"],
        other: true,
      },
      {
        id: "repeat",
        type: "single",
        label: "Has this happened before with the same person or in the same situation?",
        options: ["First time", "2–5 times", "More than 5 times", "Not sure"],
      },
      { id: "description", type: "text", label: "Briefly describe what happened", placeholder: "Please don't include names or patient details." },
    ],
  },
  {
    id: "context",
    title: "Context and triggers",
    questions: [
      {
        id: "contributors",
        type: "multi",
        label: "What do you think contributed to the incident?",
        help: "Select all that apply.",
        options: [
          "Long waiting time",
          "Communication breakdown or misunderstanding",
          "Patient confusion or disorientation (e.g. dementia, medication)",
          "Distressed or grieving family member",
          "Alcohol or drugs",
          "Refused request or treatment",
          "Not enough staff on shift",
          "Conflict between staff",
          "Don't know",
        ],
        exclusive: ["Don't know"],
        other: true,
      },
      { id: "alone", type: "single", label: "Were you alone when it happened?", options: ["Yes", "No", "Prefer not to say"] },
      {
        id: "help",
        type: "single",
        label: "Did you get help during the incident?",
        options: ["Yes, quickly", "Yes, but it took too long", "No help was available", "I didn't need help"],
      },
    ],
  },
  {
    id: "measures",
    title: "Safety measures",
    questions: [
      {
        id: "available",
        type: "multi",
        label: "Which of these were available to you?",
        help: "Select all that apply.",
        options: ["Panic / SOS button", "Colleagues nearby", "Security staff", "Locked or secured entrance", "Cameras", "None of these", "Don't know"],
        exclusive: ["None of these", "Don't know"],
      },
      {
        id: "procedure",
        type: "single",
        label: "Did you know what to do during the incident?",
        options: ["Yes, there is a clear procedure", "Somewhat", "No"],
      },
      {
        id: "harm",
        type: "multi",
        label: "Were you harmed?",
        help: "Select all that apply.",
        options: ["No", "Physical injury", "Emotional distress", "Needed time off work", "Prefer not to say"],
        exclusive: ["No", "Prefer not to say"],
      },
    ],
  },
  {
    id: "reporting",
    title: "Reporting and support",
    questions: [
      {
        id: "reportedElsewhere",
        type: "single",
        label: "Have you reported this anywhere else?",
        options: ["Supervisor", "Official hospital/hospice system", "Colleague only", NOT_REPORTED],
      },
      {
        id: "whyNot",
        type: "multi",
        label: "Why not?",
        help: "Select all that apply.",
        showIf: (a) => a.reportedElsewhere === NOT_REPORTED,
        options: [
          "It's part of the job",
          "It takes too much time",
          "I didn't know how",
          "Nothing would change",
          "Fear of negative consequences",
          "It didn't seem serious enough",
        ],
        other: true,
      },
      { id: "followUp", type: "single", label: "Would you like support or follow-up?", options: ["No", WANTS_CONTACT] },
      {
        id: "contact",
        type: "text",
        short: true,
        label: "Email or phone",
        help: "Only used to contact you about support. Leave blank to stay fully anonymous.",
        showIf: (a) => a.followUp === WANTS_CONTACT,
      },
    ],
  },
  {
    id: "prevention",
    title: "Prevention",
    intro: "Optional.",
    questions: [
      {
        id: "wouldHelp",
        type: "multi",
        label: "What would have helped prevent this or keep you safer?",
        help: "Select all that apply.",
        options: [
          "Cameras",
          "Secured entrances",
          "SOS / panic button",
          "More staff on shift",
          "Security staff",
          "De-escalation training",
          "Clearer procedures",
          "Better communication with patients / families",
        ],
        other: true,
      },
    ],
  },
];

export const allQuestions = sections.flatMap((s) => s.questions);

// 30-second quick report: where you work, incident type, who was involved.
const QUICK_IDS = ["workplace", "incidentType", "involved"];
export const quickSections: Section[] = [
  { id: "quick", title: "Quick report", questions: allQuestions.filter((q) => QUICK_IDS.includes(q.id)) },
];

export function isVisible(q: Question, answers: Answers) {
  return !q.showIf || q.showIf(answers);
}

// Pass `other` to also require text when "Other" is the only choice.
export function isAnswered(value: Answers[string] | undefined, other?: string) {
  if (value === undefined) return false;
  const needsOther = other !== undefined && other.trim() === "";
  if (typeof value === "string") return value.trim() !== "" && !(value === OTHER && needsOther);
  if (Array.isArray(value)) return value.length > 0 && !(value.length === 1 && value[0] === OTHER && needsOther);
  return Object.values(value).some((v) => v.trim() !== "");
}
