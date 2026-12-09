export type CountryCode = "uk" | "ca" | "au" | "de" | "ie" | "nl"
export type Level = "bachelors" | "masters" | "mba" | "phd"
export type Field = "computing" | "business" | "engineering" | "health" | "design" | "data"

export type Country = {
  code: CountryCode
  name: string
  flag: string
  blurb: string
  /** Annual tuition range in INR lakh, for a typical public/mid-tier institution. */
  tuition: [number, number]
  living: [number, number]
  /** Months of post-study work rights for a master's graduate. */
  psw: number
  intakes: string[]
  minIelts: number
  visaNote: string
  /** Shown as a reason when the quiz matches on it. */
  strengths: string[]
}

export const countries: Country[] = [
  { code: "uk", name: "United Kingdom", flag: "🇬🇧", blurb: "One-year master's degrees and a two-year Graduate Route, so you finish and start earning sooner.", tuition: [18, 32], living: [9, 14], psw: 24, intakes: ["September", "January"], minIelts: 6.5, visaNote: "Student route visa; financial evidence held 28 days.", strengths: ["Shortest master's", "Large Indian alumni networks", "No separate state applications"] },
  { code: "ca", name: "Canada", flag: "🇨🇦", blurb: "Up to three years of post-graduation work permit and a clear path to permanent residence.", tuition: [12, 24], living: [8, 12], psw: 36, intakes: ["September", "January", "May"], minIelts: 6.5, visaNote: "Study permit; Guaranteed Investment Certificate commonly required.", strengths: ["Longest work rights", "Route to residence", "Three intakes a year"] },
  { code: "au", name: "Australia", flag: "🇦🇺", blurb: "Strong engineering and health faculties, and part-time work allowed during term.", tuition: [16, 30], living: [10, 15], psw: 24, intakes: ["February", "July"], minIelts: 6.5, visaNote: "Subclass 500; genuine student requirement.", strengths: ["Work while studying", "Strong health faculties", "February and July intakes"] },
  { code: "de", name: "Germany", flag: "🇩🇪", blurb: "Public universities charge no tuition for most master's degrees; you budget for living costs only.", tuition: [0, 4], living: [8, 11], psw: 18, intakes: ["October", "April"], minIelts: 6.0, visaNote: "Blocked account of about €11,900 required.", strengths: ["Lowest tuition", "Strong engineering", "Blocked-account route is predictable"] },
  { code: "ie", name: "Ireland", flag: "🇮🇪", blurb: "English-speaking EU base with two years of stay-back and a dense cluster of tech employers.", tuition: [14, 26], living: [9, 13], psw: 24, intakes: ["September", "January"], minIelts: 6.5, visaNote: "Stamp 2 student permission.", strengths: ["EU and English speaking", "Tech employer cluster", "Two-year stay back"] },
  { code: "nl", name: "Netherlands", flag: "🇳🇱", blurb: "Taught-in-English programmes at research universities, with a one-year orientation visa after.", tuition: [13, 22], living: [10, 14], psw: 12, intakes: ["September", "February"], minIelts: 6.5, visaNote: "Residence permit applied for by the university.", strengths: ["Taught in English", "Research-led teaching", "University handles the permit"] },
]
export const countryByCode = (c: string) => countries.find((x) => x.code === c)

export type Programme = {
  id: string
  title: string
  institution: string
  country: CountryCode
  city: string
  level: Level
  field: Field
  months: number
  /** Annual tuition in INR lakh. */
  tuition: number
  minGpa: number // out of 10
  minIelts: number
  scholarship?: string
  intakes: string[]
}

/** Sample programme catalogue. Institutions are fictional, as is every figure. */
export const programmes: Programme[] = [
  { id: "p-01", title: "MSc Advanced Computing", institution: "Northgate University", country: "uk", city: "Manchester", level: "masters", field: "computing", months: 12, tuition: 24, minGpa: 6.5, minIelts: 6.5, scholarship: "International merit award up to £5,000", intakes: ["September", "January"] },
  { id: "p-02", title: "MSc Data Science & AI", institution: "Riverhall University", country: "uk", city: "Leeds", level: "masters", field: "data", months: 12, tuition: 26, minGpa: 6.0, minIelts: 6.5, intakes: ["September"] },
  { id: "p-03", title: "MSc Management", institution: "Caldermoor Business School", country: "uk", city: "Birmingham", level: "masters", field: "business", months: 12, tuition: 28, minGpa: 6.0, minIelts: 6.5, scholarship: "Early-offer bursary of £3,000", intakes: ["September", "January"] },
  { id: "p-04", title: "MEng Mechanical Engineering", institution: "Fairport Institute of Technology", country: "uk", city: "Sheffield", level: "masters", field: "engineering", months: 12, tuition: 23, minGpa: 6.5, minIelts: 6.5, intakes: ["September"] },
  { id: "p-05", title: "MSc Computer Science", institution: "Lakeview University", country: "ca", city: "Toronto", level: "masters", field: "computing", months: 20, tuition: 19, minGpa: 7.0, minIelts: 6.5, intakes: ["September", "January"] },
  { id: "p-06", title: "Postgraduate Diploma in Data Analytics", institution: "Maple Ridge College", country: "ca", city: "Vancouver", level: "masters", field: "data", months: 16, tuition: 13, minGpa: 5.5, minIelts: 6.0, scholarship: "Entrance award of CAD 2,000", intakes: ["September", "January", "May"] },
  { id: "p-07", title: "MBA", institution: "Harbourline School of Business", country: "ca", city: "Halifax", level: "mba", field: "business", months: 24, tuition: 22, minGpa: 6.5, minIelts: 6.5, intakes: ["September"] },
  { id: "p-08", title: "Master of Nursing", institution: "Southcross University", country: "au", city: "Brisbane", level: "masters", field: "health", months: 18, tuition: 21, minGpa: 6.5, minIelts: 7.0, intakes: ["February", "July"] },
  { id: "p-09", title: "Master of Information Technology", institution: "Barrier Reef University", country: "au", city: "Melbourne", level: "masters", field: "computing", months: 24, tuition: 25, minGpa: 6.0, minIelts: 6.5, scholarship: "Vice-Chancellor's award, 20% of tuition", intakes: ["February", "July"] },
  { id: "p-10", title: "MSc Mechatronics", institution: "Technische Hochschule Rheinau", country: "de", city: "Aachen", level: "masters", field: "engineering", months: 24, tuition: 0, minGpa: 7.0, minIelts: 6.0, intakes: ["October", "April"] },
  { id: "p-11", title: "MSc Computer Science", institution: "Universität Baldenbach", country: "de", city: "Munich", level: "masters", field: "computing", months: 24, tuition: 0, minGpa: 7.5, minIelts: 6.5, intakes: ["October"] },
  { id: "p-12", title: "MSc Business Analytics", institution: "Liffeybridge University", country: "ie", city: "Dublin", level: "masters", field: "data", months: 12, tuition: 20, minGpa: 6.0, minIelts: 6.5, scholarship: "Global excellence award of €4,000", intakes: ["September"] },
  { id: "p-13", title: "MSc Interaction Design", institution: "Kilcarran College of Art", country: "ie", city: "Cork", level: "masters", field: "design", months: 12, tuition: 17, minGpa: 5.5, minIelts: 6.5, intakes: ["September", "January"] },
  { id: "p-14", title: "MSc Artificial Intelligence", institution: "Rijnstad University", country: "nl", city: "Utrecht", level: "masters", field: "data", months: 24, tuition: 18, minGpa: 7.0, minIelts: 6.5, intakes: ["September"] },
  { id: "p-15", title: "MSc Industrial Design", institution: "Delfhaven Institute", country: "nl", city: "Rotterdam", level: "masters", field: "design", months: 24, tuition: 16, minGpa: 6.5, minIelts: 6.5, intakes: ["September", "February"] },
  { id: "p-16", title: "BSc Computer Science", institution: "Northgate University", country: "uk", city: "Manchester", level: "bachelors", field: "computing", months: 36, tuition: 19, minGpa: 6.0, minIelts: 6.0, intakes: ["September"] },
  { id: "p-17", title: "Bachelor of Business", institution: "Southcross University", country: "au", city: "Brisbane", level: "bachelors", field: "business", months: 36, tuition: 18, minGpa: 5.5, minIelts: 6.0, intakes: ["February", "July"] },
  { id: "p-18", title: "MSc Public Health", institution: "Riverhall University", country: "uk", city: "Leeds", level: "masters", field: "health", months: 12, tuition: 22, minGpa: 6.0, minIelts: 6.5, intakes: ["September", "January"] },
]

export const levelLabel: Record<Level, string> = { bachelors: "Bachelor's", masters: "Master's", mba: "MBA", phd: "PhD" }
export const fieldLabel: Record<Field, string> = { computing: "Computing & IT", business: "Business & management", engineering: "Engineering", health: "Health & nursing", design: "Design", data: "Data & AI" }
