import type { CountryCode, Field, Level } from "./catalogue"

export const STAGES = ["new", "counselled", "applied", "offer", "visa", "enrolled"] as const
export type Stage = (typeof STAGES)[number]
export const stageLabel: Record<Stage, string> = { new: "New", counselled: "Counselled", applied: "Applied", offer: "Offer", visa: "Visa", enrolled: "Enrolled" }
export const stageColor: Record<Stage, string> = { new: "gray", counselled: "royal", applied: "indigo", offer: "sunny", visa: "teal", enrolled: "green" }

export type Source = "quiz" | "counselling-form" | "referral" | "walk-in" | "instagram"
export const sourceLabel: Record<Source, string> = { quiz: "Eligibility quiz", "counselling-form": "Counselling form", referral: "Referral", "walk-in": "Walk-in", instagram: "Instagram" }

export type DocKey = "passport" | "transcripts" | "ielts" | "sop" | "lors" | "funds" | "cv" | "offer-letter"
export const docLabel: Record<DocKey, string> = {
  passport: "Passport", transcripts: "Academic transcripts", ielts: "IELTS scorecard", sop: "Statement of purpose",
  lors: "Letters of recommendation", funds: "Proof of funds", cv: "CV", "offer-letter": "Offer letter",
}
/** Documents expected by the time a lead reaches each stage. */
export const docsForStage: Record<Stage, DocKey[]> = {
  new: [],
  counselled: ["passport", "transcripts"],
  applied: ["passport", "transcripts", "ielts", "sop", "lors", "cv"],
  offer: ["passport", "transcripts", "ielts", "sop", "lors", "cv"],
  visa: ["passport", "transcripts", "ielts", "sop", "lors", "cv", "funds", "offer-letter"],
  enrolled: ["passport", "transcripts", "ielts", "sop", "lors", "cv", "funds", "offer-letter"],
}

export type TimelineEntry = { at: string; kind: "stage" | "note" | "call" | "email" | "whatsapp" | "doc"; text: string; by?: string }
export type Task = { id: string; title: string; due: string; done: boolean }

export type Lead = {
  id: string
  name: string
  email: string
  phone: string
  city: string
  stage: Stage
  source: Source
  counsellor: string
  createdAt: string
  level: Level
  field: Field
  destinations: CountryCode[]
  gpa: number
  ielts: number | null
  budget: number
  intake: string
  /** Programme ids the counsellor has shortlisted. */
  shortlist: string[]
  docs: Partial<Record<DocKey, boolean>>
  tasks: Task[]
  timeline: TimelineEntry[]
  notes: string
  /** Quiz score when the lead arrived through the quiz, for the source report. */
  quizScore?: number
  seed?: boolean
}

export const counsellors = ["Meera N.", "Arjun R.", "Fatima S.", "Vikram T."]

const day = (n: number) => {
  const d = new Date(Date.UTC(2026, 11, 9) + n * 86400000)
  return d.toISOString().slice(0, 10)
}
const at = (n: number, h = 10) => `${day(n)}T${String(h).padStart(2, "0")}:15:00Z`

/** Sample pipeline. Everyone here is fictional. */
export const seedLeads: Lead[] = [
  {
    id: "L-2041", name: "Ananya Deshmukh", email: "ananya@example.com", phone: "+91 00000 00001", city: "Pune", stage: "new", source: "quiz", counsellor: "Meera N.", createdAt: at(-1, 9),
    level: "masters", field: "data", destinations: ["uk", "ie"], gpa: 8.1, ielts: 7.0, budget: 35, intake: "September", shortlist: ["p-02", "p-12"],
    docs: { passport: true }, quizScore: 88,
    tasks: [{ id: "t1", title: "First counselling call", due: day(0), done: false }],
    timeline: [{ at: at(-1, 9), kind: "stage", text: "Lead created from the eligibility quiz (score 88)" }],
    notes: "Wants a one-year master's and is set on starting work straight after.", seed: true,
  },
  {
    id: "L-2042", name: "Rohan Iyer", email: "rohan@example.com", phone: "+91 00000 00002", city: "Bengaluru", stage: "counselled", source: "quiz", counsellor: "Arjun R.", createdAt: at(-9, 11),
    level: "masters", field: "computing", destinations: ["ca"], gpa: 7.4, ielts: 6.5, budget: 28, intake: "September", shortlist: ["p-05", "p-06"],
    docs: { passport: true, transcripts: true }, quizScore: 81,
    tasks: [{ id: "t1", title: "Collect IELTS scorecard", due: day(0), done: false }, { id: "t2", title: "Draft SOP review", due: day(4), done: false }],
    timeline: [
      { at: at(-9, 11), kind: "stage", text: "Lead created from the eligibility quiz (score 81)" },
      { at: at(-7, 15), kind: "call", text: "45-minute counselling call: shortlisted Lakeview and Maple Ridge", by: "Arjun R." },
      { at: at(-7, 16), kind: "stage", text: "Moved to Counselled" },
    ],
    notes: "Budget is firm. Parents want a route to permanent residence, so Canada leads.", seed: true,
  },
  {
    id: "L-2043", name: "Sneha Kulkarni", email: "sneha@example.com", phone: "+91 00000 00003", city: "Mumbai", stage: "applied", source: "referral", counsellor: "Meera N.", createdAt: at(-26, 12),
    level: "masters", field: "health", destinations: ["au"], gpa: 7.9, ielts: 7.5, budget: 34, intake: "February", shortlist: ["p-08"],
    docs: { passport: true, transcripts: true, ielts: true, sop: true, lors: true, cv: true },
    tasks: [{ id: "t1", title: "Chase Southcross acknowledgement", due: day(1), done: false }],
    timeline: [
      { at: at(-26, 12), kind: "stage", text: "Referred by a past student" },
      { at: at(-21, 10), kind: "call", text: "Counselling call: Australia for nursing", by: "Meera N." },
      { at: at(-12, 14), kind: "doc", text: "SOP and two LORs received" },
      { at: at(-6, 9), kind: "stage", text: "Application submitted to Southcross University" },
    ],
    notes: "Registered nurse with two years' experience; needs the February intake.", seed: true,
  },
  {
    id: "L-2044", name: "Kabir Menon", email: "kabir@example.com", phone: "+91 00000 00004", city: "Kochi", stage: "offer", source: "counselling-form", counsellor: "Fatima S.", createdAt: at(-40, 10),
    level: "masters", field: "engineering", destinations: ["de"], gpa: 8.6, ielts: 6.5, budget: 16, intake: "October", shortlist: ["p-10"],
    docs: { passport: true, transcripts: true, ielts: true, sop: true, lors: true, cv: true, "offer-letter": true },
    tasks: [{ id: "t1", title: "Open blocked account", due: day(0), done: false }, { id: "t2", title: "Book visa appointment", due: day(7), done: false }],
    timeline: [
      { at: at(-40, 10), kind: "stage", text: "Enquiry through the counselling form" },
      { at: at(-34, 11), kind: "call", text: "Counselling call: public universities in Germany", by: "Fatima S." },
      { at: at(-20, 9), kind: "stage", text: "Applied to TH Rheinau" },
      { at: at(-3, 16), kind: "stage", text: "Unconditional offer received" },
    ],
    notes: "Tuition-free route matters most; family budget is tight.", seed: true,
  },
  {
    id: "L-2045", name: "Ishita Bansal", email: "ishita@example.com", phone: "+91 00000 00005", city: "Delhi", stage: "visa", source: "quiz", counsellor: "Vikram T.", createdAt: at(-62, 13),
    level: "masters", field: "business", destinations: ["uk"], gpa: 7.2, ielts: 7.0, budget: 40, intake: "January", shortlist: ["p-03"],
    docs: { passport: true, transcripts: true, ielts: true, sop: true, lors: true, cv: true, funds: true, "offer-letter": true }, quizScore: 76,
    tasks: [{ id: "t1", title: "Upload CAS to the visa application", due: day(2), done: false }],
    timeline: [
      { at: at(-62, 13), kind: "stage", text: "Lead created from the eligibility quiz (score 76)" },
      { at: at(-55, 10), kind: "call", text: "Counselling call: UK one-year master's", by: "Vikram T." },
      { at: at(-40, 9), kind: "stage", text: "Applied to Caldermoor Business School" },
      { at: at(-18, 15), kind: "stage", text: "Offer received, deposit paid" },
      { at: at(-5, 11), kind: "stage", text: "CAS issued; visa application started" },
    ],
    notes: "January intake. Funds held for the required 28 days.", seed: true,
  },
  {
    id: "L-2046", name: "Aarav Shetty", email: "aarav@example.com", phone: "+91 00000 00006", city: "Hyderabad", stage: "enrolled", source: "instagram", counsellor: "Arjun R.", createdAt: at(-120, 10),
    level: "masters", field: "computing", destinations: ["ie"], gpa: 7.8, ielts: 7.0, budget: 30, intake: "September", shortlist: ["p-12"],
    docs: { passport: true, transcripts: true, ielts: true, sop: true, lors: true, cv: true, funds: true, "offer-letter": true },
    tasks: [],
    timeline: [
      { at: at(-120, 10), kind: "stage", text: "Enquiry from Instagram" },
      { at: at(-96, 11), kind: "stage", text: "Applied to Liffeybridge University" },
      { at: at(-70, 14), kind: "stage", text: "Offer accepted" },
      { at: at(-30, 9), kind: "stage", text: "Visa granted" },
      { at: at(-14, 12), kind: "stage", text: "Enrolled and flew out" },
    ],
    notes: "Now in Dublin. Happy to speak to prospective students.", seed: true,
  },
  {
    id: "L-2047", name: "Divya Raghunathan", email: "divya@example.com", phone: "+91 00000 00007", city: "Chennai", stage: "new", source: "quiz", counsellor: "Fatima S.", createdAt: at(0, 8),
    level: "bachelors", field: "business", destinations: [], gpa: 6.4, ielts: null, budget: 22, intake: "September", shortlist: [],
    docs: {}, quizScore: 54,
    tasks: [{ id: "t1", title: "Explain IELTS timeline", due: day(0), done: false }],
    timeline: [{ at: at(0, 8), kind: "stage", text: "Lead created from the eligibility quiz (score 54)" }],
    notes: "Hasn't taken IELTS. Open on destination.", seed: true,
  },
  {
    id: "L-2048", name: "Nikhil Gowda", email: "nikhil@example.com", phone: "+91 00000 00008", city: "Mysuru", stage: "counselled", source: "walk-in", counsellor: "Vikram T.", createdAt: at(-15, 16),
    level: "mba", field: "business", destinations: ["ca", "uk"], gpa: 6.9, ielts: 6.5, budget: 26, intake: "September", shortlist: ["p-07"],
    docs: { passport: true, transcripts: true },
    tasks: [{ id: "t1", title: "Send Harbourline brochure", due: day(-1), done: false }],
    timeline: [
      { at: at(-15, 16), kind: "stage", text: "Walked into the Indiranagar office" },
      { at: at(-13, 11), kind: "call", text: "Counselling call: MBA options under ₹26L", by: "Vikram T." },
    ],
    notes: "Four years of work experience. Wants a two-year MBA with a co-op.", seed: true,
  },
]

export type Template = { id: string; channel: "whatsapp" | "email"; stage: Stage; name: string; subject?: string; body: string }

/** Message templates with {{placeholders}} the counsellor fills from the lead. */
export const templates: Template[] = [
  { id: "tpl-1", channel: "whatsapp", stage: "new", name: "First contact", body: "Hi {{name}}, this is {{counsellor}} from PathAbroad. Thanks for taking our eligibility quiz. Based on your answers, {{topCountry}} looks like a strong fit. Would a 20-minute call on {{date}} suit you?" },
  { id: "tpl-2", channel: "email", stage: "counselled", name: "Shortlist summary", subject: "Your shortlist and next steps — PathAbroad", body: "Hi {{name}},\n\nThanks for your time today. Here is the shortlist we agreed:\n\n{{shortlist}}\n\nTo move forward I need:\n- Academic transcripts\n- Passport copy\n- IELTS scorecard (or your test date)\n\nSend them over and I'll start the applications.\n\n{{counsellor}}\nPathAbroad" },
  { id: "tpl-3", channel: "whatsapp", stage: "applied", name: "Application submitted", body: "Hi {{name}}, your application to {{institution}} has gone in. Decisions usually take 3–5 weeks. I'll message as soon as I hear anything." },
  { id: "tpl-4", channel: "email", stage: "offer", name: "Offer received", subject: "Your offer from {{institution}}", body: "Hi {{name}},\n\nGood news: {{institution}} has made you an offer. The deposit deadline is {{date}}.\n\nNext steps:\n1. Review the offer conditions\n2. Pay the deposit\n3. Start the visa file (proof of funds)\n\nI've attached the offer letter.\n\n{{counsellor}}" },
  { id: "tpl-5", channel: "whatsapp", stage: "visa", name: "Visa checklist", body: "Hi {{name}}, visa stage now. Please have ready: passport, offer letter, proof of funds held for 28 days, and your medical if required. Shall I book your appointment for {{date}}?" },
  { id: "tpl-6", channel: "email", stage: "enrolled", name: "Pre-departure", subject: "Pre-departure checklist — {{institution}}", body: "Hi {{name}},\n\nCongratulations. Before you fly:\n- Forex card and first month's rent\n- Accommodation confirmation\n- Airport pickup\n- Our student WhatsApp group for {{topCountry}}\n\nSafe travels.\n\n{{counsellor}}" },
]
