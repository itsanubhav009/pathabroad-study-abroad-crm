"use client"

import { useState } from "react"
import { notifications } from "@mantine/notifications"
import { localLeads, newLeadId } from "@/lib/leads-store"
import { matchProgrammes, type QuizAnswers } from "@/lib/match"
import type { Lead } from "@/lib/crm"
import { Quiz } from "./quiz"
import { Results } from "./results"

/** Runs the quiz, captures the lead into the CRM pipeline, then shows the results. */
export function QuizFlow() {
  const [done, setDone] = useState<{ answers: QuizAnswers; ref: string } | null>(null)

  function finish(answers: QuizAnswers, who: { name: string; email: string; phone: string; city: string }) {
    const matches = matchProgrammes(answers)
    const id = newLeadId()
    const now = new Date().toISOString()
    const lead: Lead = {
      id, name: who.name, email: who.email, phone: who.phone, city: who.city || "—",
      stage: "new", source: "quiz", counsellor: "Meera N.", createdAt: now,
      level: answers.level, field: answers.field, destinations: answers.destinations,
      gpa: answers.gpa, ielts: answers.ielts, budget: answers.budget, intake: answers.intake,
      shortlist: matches.slice(0, 3).map((m) => m.programme.id),
      docs: {}, tasks: [{ id: "t1", title: "First counselling call", due: now.slice(0, 10), done: false }],
      timeline: [{ at: now, kind: "stage", text: `Lead created from the eligibility quiz (top match ${matches[0]?.score ?? 0})` }],
      notes: "", quizScore: matches[0]?.score ?? 0,
    }
    localLeads.set((prev) => [lead, ...prev])
    void fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, name: lead.name, email: lead.email, phone: lead.phone, city: lead.city, source: "quiz", level: lead.level, field: lead.field, destinations: lead.destinations, gpa: lead.gpa, ielts: lead.ielts, budget: lead.budget, intake: lead.intake, quizScore: lead.quizScore }) }).catch(() => {})
    notifications.show({ title: "Results ready", message: `Saved as ${id} for a counsellor`, color: "royal" })
    setDone({ answers, ref: id })
    window.scrollTo({ top: 0 })
  }

  if (done) return <Results answers={done.answers} matches={matchProgrammes(done.answers)} leadRef={done.ref} />
  return <Quiz onDone={finish} />
}
