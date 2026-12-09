import { countries, countryByCode, programmes, type CountryCode, type Field, type Level, type Programme } from "./catalogue"

export type QuizAnswers = {
  /** Countries the student is curious about; empty means "open to anywhere". */
  destinations: CountryCode[]
  level: Level
  field: Field
  /** Percentage or CGPA converted to a 10-point scale by the form. */
  gpa: number
  ielts: number | null
  /** Total budget per year in INR lakh, tuition plus living. */
  budget: number
  intake: string
  /** Weight on staying to work after the course. */
  workAfter: "essential" | "nice" | "no"
}

export type Reason = { ok: boolean; text: string }
export type Match = {
  programme: Programme
  score: number
  reasons: Reason[]
  /** Estimated first-year cost in INR lakh: tuition plus mid-point living. */
  yearCost: number
  verdict: "strong" | "possible" | "stretch"
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Level 26 + subject 22 + destination 16 + CGPA 14 + IELTS 12 + budget 16 + intake 8 + work 10 + scholarship 4. */
const MAX_SCORE = 128

/**
 * Scores each programme out of 100 and records why, so the result screen can show its working
 * rather than an unexplained ranking. Nothing is hidden: failures are listed alongside passes.
 */
export function matchProgrammes(a: QuizAnswers): Match[] {
  return programmes
    .map((p) => {
      const country = countryByCode(p.country)!
      const livingMid = (country.living[0] + country.living[1]) / 2
      const yearCost = round1(p.tuition + livingMid)
      const reasons: Reason[] = []
      let score = 0

      if (p.level === a.level) { score += 26; reasons.push({ ok: true, text: `Matches the level you want (${p.level === "mba" ? "MBA" : p.level})` }) }
      else { reasons.push({ ok: false, text: `Different level from the one you chose` }) }

      if (p.field === a.field) { score += 22; reasons.push({ ok: true, text: "Directly in your subject area" }) }
      else if ((a.field === "computing" && p.field === "data") || (a.field === "data" && p.field === "computing")) { score += 13; reasons.push({ ok: true, text: "Closely related subject area" }) }
      else { reasons.push({ ok: false, text: "Outside your subject area" }) }

      if (a.destinations.length === 0) { score += 8; reasons.push({ ok: true, text: "You're open to any destination" }) }
      else if (a.destinations.includes(p.country)) { score += 16; reasons.push({ ok: true, text: `In ${country.name}, one of your chosen destinations` }) }
      else { reasons.push({ ok: false, text: `In ${country.name}, which you didn't shortlist` }) }

      if (a.gpa >= p.minGpa) { score += 14; reasons.push({ ok: true, text: `Your ${round1(a.gpa)} CGPA clears the ${p.minGpa} entry requirement` }) }
      else if (a.gpa >= p.minGpa - 0.5) { score += 6; reasons.push({ ok: false, text: `Your ${round1(a.gpa)} CGPA is just under the ${p.minGpa} requirement; a strong statement can help` }) }
      else { reasons.push({ ok: false, text: `Entry needs ${p.minGpa} CGPA and you have ${round1(a.gpa)}` }) }

      if (a.ielts == null) { score += 4; reasons.push({ ok: false, text: `IELTS not taken yet; this course needs ${p.minIelts}` }) }
      else if (a.ielts >= p.minIelts) { score += 12; reasons.push({ ok: true, text: `Your IELTS ${a.ielts} meets the ${p.minIelts} requirement` }) }
      else { reasons.push({ ok: false, text: `Needs IELTS ${p.minIelts}; you scored ${a.ielts}` }) }

      if (yearCost <= a.budget) { score += 16; reasons.push({ ok: true, text: `About ₹${yearCost}L a year, inside your ₹${a.budget}L budget` }) }
      else if (yearCost <= a.budget * 1.15) { score += 7; reasons.push({ ok: false, text: `About ₹${yearCost}L a year, a little over your ₹${a.budget}L budget` }) }
      else { reasons.push({ ok: false, text: `About ₹${yearCost}L a year, well over your ₹${a.budget}L budget` }) }

      if (p.intakes.includes(a.intake)) { score += 8; reasons.push({ ok: true, text: `Takes a ${a.intake} intake` }) }
      else { reasons.push({ ok: false, text: `No ${a.intake} intake; runs in ${p.intakes.join(" and ")}` }) }

      if (a.workAfter === "essential") {
        if (country.psw >= 24) { score += 10; reasons.push({ ok: true, text: `${country.psw} months of post-study work rights` }) }
        else { reasons.push({ ok: false, text: `Only ${country.psw} months of post-study work rights` }) }
      } else if (a.workAfter === "nice" && country.psw >= 24) {
        score += 4
        reasons.push({ ok: true, text: `${country.psw} months of post-study work rights` })
      }

      if (p.scholarship) { score += 4; reasons.push({ ok: true, text: p.scholarship }) }

      // Normalised against the maximum a course can earn, so the top of the list still separates.
      const pct = Math.round((score / MAX_SCORE) * 100)
      const verdict: Match["verdict"] = pct >= 72 ? "strong" : pct >= 52 ? "possible" : "stretch"
      return { programme: p, score: pct, reasons, yearCost, verdict }
    })
    .sort((x, y) => y.score - x.score)
}

/** Country-level summary used above the programme list. */
export function matchCountries(a: QuizAnswers, matches: Match[]) {
  return countries
    .map((c) => {
      const mine = matches.filter((m) => m.programme.country === c.code)
      const best = mine[0]
      return { country: c, best: best?.score ?? 0, count: mine.filter((m) => m.verdict !== "stretch").length, affordable: mine.some((m) => m.yearCost <= a.budget) }
    })
    .sort((x, y) => y.best - x.best)
}

/** CGPA from a percentage, the conversion most Indian universities publish. */
export const percentToGpa = (pct: number) => round1(Math.max(0, Math.min(10, pct / 9.5)))
