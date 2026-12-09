import type { Metadata } from "next"
import { DestinationsContent } from "@/components/destinations-content"

export const metadata: Metadata = {
  title: "Destinations",
  description: "Tuition, living costs, post-study work rights and intakes compared across six study-abroad destinations.",
  alternates: { canonical: "/destinations" },
}

export default function Page() {
  return <DestinationsContent />
}
