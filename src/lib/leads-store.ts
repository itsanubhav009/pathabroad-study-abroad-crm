"use client"

import { seedLeads, type Lead } from "./crm"
import { createStore } from "./store"

/** Leads captured in this browser, merged over the seeded pipeline. Edits are kept separately. */
export const localLeads = createStore<Lead[]>("pa-leads-v1", [])
export const leadEdits = createStore<Record<string, Partial<Lead>>>("pa-lead-edits-v1", {})

export function mergeLeads(local: Lead[], edits: Record<string, Partial<Lead>>): Lead[] {
  return [...local, ...seedLeads].map((l) => ({ ...l, ...(edits[l.id] ?? {}) }))
}

export const newLeadId = () => `L-${Math.floor(3000 + Math.random() * 6999)}`
export const newId = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`
