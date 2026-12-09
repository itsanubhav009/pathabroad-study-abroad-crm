import type { Metadata } from "next"
import { Suspense } from "react"
import { QuizFlow } from "@/components/quiz/quiz-flow"

export const metadata: Metadata = {
  title: "Eligibility quiz",
  description: "Eight questions, then see which countries and courses you actually qualify for, with the reasoning shown.",
  alternates: { canonical: "/quiz" },
}

export default function QuizPage() {
  return <Suspense fallback={<div style={{ minHeight: "60vh" }} />}><QuizFlow /></Suspense>
}
