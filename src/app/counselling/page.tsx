import type { Metadata } from "next"
import { CounsellingContent } from "@/components/counselling-content"

export const metadata: Metadata = {
  title: "Book counselling",
  description: "Book a free 30-minute counselling session with a PathAbroad counsellor.",
  alternates: { canonical: "/counselling" },
}

export default function Page() {
  return <CounsellingContent />
}
