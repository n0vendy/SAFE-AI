// Baseline survey results: 33 respondents across 2 hospital sites and 1 hospice.
// Small sample — preliminary trends only, not generalisable to a wider population.

export type Bar = { label: string; value: number; detail: string };
export type Pair = { label: string; a: number; b: number; aDetail?: string; bDetail?: string };

export const sample = { respondents: 33, hospitals: 2, hospices: 1 };

export const headline = [
  { label: "Experienced verbal insults", value: "63.6%", note: "21 of 33, in the past 6 months" },
  { label: "Reported none of their incidents", value: "56%", note: "14 of 25 staff who had an incident" },
  { label: "Know a reporting procedure exists", value: "42.4%", note: "14 of 33 respondents" },
  { label: "Have security staff available", value: "0%", note: "0 of 33, at every site" },
];

// Share of all 33 respondents who experienced each incident type in the past 6 months.
export const prevalence: Bar[] = [
  { label: "Verbal insults", value: 63.6, detail: "21/33" },
  { label: "Threats", value: 42.4, detail: "14/33" },
  { label: "Physical assault (or attempted)", value: 27.3, detail: "9/33" },
  { label: "Bullying / intimidation by colleagues", value: 21.2, detail: "7/33" },
  { label: "Sexual harassment", value: 18.2, detail: "6/33" },
  { label: "Bullying / intimidation by a supervisor", value: 6.1, detail: "2/33" },
];

// Share of all 33 respondents who said each safeguard is present at their workplace.
export const infrastructure: Bar[] = [
  { label: "Aggression training", value: 69.7, detail: "23/33" },
  { label: "Employer post-incident support", value: 42.4, detail: "14/33 (11 didn't know)" },
  { label: "Panic button", value: 39.4, detail: "13/33" },
  { label: "Secured premises", value: 36.4, detail: "12/33" },
  { label: "Clear procedures for aggression / violence", value: 30.3, detail: "10/33" },
  { label: "Available security staff", value: 0, detail: "0/33" },
];

// Of the 25 staff who experienced an incident (one did not answer).
export const reporting: Bar[] = [
  { label: "Reported none", value: 56, detail: "14/25" },
  { label: "Reported some", value: 12, detail: "3/25" },
  { label: "Reported all", value: 28, detail: "7/25" },
];

// Hospital (a) vs. hospice (b).
export const settings = { a: "Hospital", b: "Hospice" };
export const settingComparison: Pair[] = [
  { label: "Panic button / quick alert", a: 15.8, b: 66.7 },
  { label: "Clear aggression procedures", a: 5.3, b: 75.0 },
  { label: "Employer post-incident support", a: 21.1, b: 83.3 },
  { label: "Reported all incidents to supervisor", a: 13.3, b: 50.0, aDetail: "2/15", bDetail: "5/10" },
];

export const findings = [
  {
    title: "Hospice nursing assistants face the most aggression",
    text: "Every hospice nursing assistant had experienced verbal insults, and 62.5% (5 of 8) had faced physical or attempted assault in the past 6 months.",
  },
  {
    title: "Different settings, different triggers",
    text: "Hospital incidents were mainly triggered by long waits and communication breakdowns. Hospice incidents were linked to patient confusion or disorientation and to distressed family members.",
  },
  {
    title: "A reporting gap between nurses and doctors",
    text: "83.3% of hospital nurses know a reporting system exists, compared with 0% of hospital doctors, who tend to treat aggression as “part of the job” and see reporting as too time-consuming.",
  },
  {
    title: "Friction between staff, not only with patients",
    text: "Nurses described repeated conflict with doctors, including one ICU nurse bullied by a doctor more than 5 times, and doctors escalating conflicts that nurses then had to manage.",
  },
  {
    title: "Clearer procedures, more reporting",
    text: "Hospice staff reported all incidents to a supervisor far more often than hospital staff, possibly because of clearer procedures and better supervisor support.",
  },
];

// From open-text answers in both settings.
export const staffAskFor = ["Cameras", "Locked / secured entrances", "SOS buttons", "Higher staffing levels"];
