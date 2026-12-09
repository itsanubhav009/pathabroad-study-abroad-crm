import { z } from "zod"
import { countries, fieldLabel, levelLabel, programmes } from "@/lib/catalogue"
import { captureLead } from "@/lib/server/notify"
import { clientIp, limited } from "@/lib/server/rate-limit"

const schema = z.object({
  id: z.string().regex(/^L-\d{4}$/),
  name: z.string().trim().min(2).max(80),
  email: z.email().max(120),
  phone: z.string().trim().min(6).max(40),
  city: z.string().trim().max(60).optional(),
  source: z.enum(["quiz", "counselling-form"]),
  level: z.enum(["bachelors", "masters", "mba", "phd"]).optional(),
  field: z.enum(["computing", "business", "engineering", "health", "design", "data"]).optional(),
  destinations: z.array(z.enum(countries.map((c) => c.code) as [string, ...string[]])).max(6).optional(),
  gpa: z.number().min(0).max(10).optional(),
  ielts: z.number().min(0).max(9).nullable().optional(),
  budget: z.number().min(0).max(200).optional(),
  intake: z.string().max(30).optional(),
  quizScore: z.number().min(0).max(100).optional(),
  programme: z.enum(programmes.map((p) => p.id) as [string, ...string[]]).optional(),
  slot: z.string().max(60).optional(),
  message: z.string().max(1000).optional(),
  website: z.string().max(200).optional(), // honeypot: accepted, then silently discarded
})

/**
 * Captures a lead from the quiz or the counselling form.
 * Demo mode validates and answers { mode: "demo" }; the browser keeps the lead so it shows in /crm.
 */
export async function POST(req: Request) {
  if (limited(`lead:${clientIp(req)}`, 30, 60 * 60_000)) return Response.json({ error: "Too many submissions. Please email us instead." }, { status: 429 })
  let body: unknown
  try { body = await req.json() } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }) }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid lead" }, { status: 422 })
  const l = parsed.data
  if (l.website) return Response.json({ mode: "demo" })

  const summary = [
    `New ${l.source === "quiz" ? "quiz" : "counselling"} lead ${l.id}`,
    `${l.name} · ${l.email} · ${l.phone}${l.city ? ` · ${l.city}` : ""}`,
    ``,
    l.level ? `Level: ${levelLabel[l.level]}` : "",
    l.field ? `Subject: ${fieldLabel[l.field]}` : "",
    l.destinations?.length ? `Destinations: ${l.destinations.join(", ")}` : "Destinations: open",
    l.gpa != null ? `CGPA: ${l.gpa}` : "",
    `IELTS: ${l.ielts ?? "not taken"}`,
    l.budget != null ? `Budget: ₹${l.budget}L a year` : "",
    l.intake ? `Intake: ${l.intake}` : "",
    l.quizScore != null ? `Top quiz match: ${l.quizScore}/100` : "",
    l.programme ? `Interested in: ${l.programme}` : "",
    l.slot ? `Requested slot: ${l.slot}` : "",
    l.message ? `\n${l.message}` : "",
  ].filter(Boolean).join("\n")

  const mode = await captureLead({ name: l.name, email: l.email, phone: l.phone, summary })
  return Response.json({ mode, id: l.id })
}
