import type { Metadata } from "next"
import { CrmApp } from "@/components/crm/crm-app"

export const metadata: Metadata = { title: "Counsellor CRM", alternates: { canonical: "/crm" } }

export default function CrmPage() {
  return <CrmApp />
}
