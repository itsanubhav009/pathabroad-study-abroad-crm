"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"
import { Badge, Box, Button, Grid, Group, Paper, Select, Stack, Text, Textarea, TextInput, Title } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { fieldLabel, levelLabel, programmes, type Field, type Level } from "@/lib/catalogue"
import type { Lead } from "@/lib/crm"
import { localLeads, newLeadId } from "@/lib/leads-store"
import { useToday } from "@/lib/store"
import { SpotCounsel } from "@/components/spots"
import { org } from "@/lib/site"

/** Weekday slots for the next ten working days, labelled plainly. */
function nextSlots(todayIso: string, count = 10) {
  const [y, m, d] = todayIso.split("-").map(Number)
  const out: { value: string; label: string }[] = []
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  for (let i = 1; out.length < count && i < 30; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i))
    if (dt.getUTCDay() === 0) continue
    const iso = dt.toISOString().slice(0, 10)
    const label = `${DAYS[dt.getUTCDay()]} ${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`
    for (const t of ["11:00", "16:00"]) out.push({ value: `${iso} ${t}`, label: `${label}, ${t} IST` })
  }
  return out.slice(0, count)
}

export function CounsellingForm() {
  const params = useSearchParams()
  const preset = programmes.find((p) => p.id === params.get("programme"))
  // The date comes from the browser, so the prerendered HTML stays stable.
  const today = useToday()
  const slots = useMemo(() => (today ? nextSlots(today) : []), [today])
  const [f, setF] = useState({ name: "", email: "", phone: "", city: "", level: "masters" as Level, field: (preset?.field ?? "computing") as Field, slot: "", message: preset ? `I'd like to talk about ${preset.title} at ${preset.institution}.` : "", website: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ id: string; slot: string } | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.name.trim().length < 2) errs.name = "Enter your name"
    if (!/^\S+@\S+\.\S+$/.test(f.email)) errs.email = "Enter a valid email address"
    if (!/^[+\d][\d\s()-]{5,}$/.test(f.phone.trim())) errs.phone = "Enter a phone number"
    setErrors(errs)
    const chosen = f.slot || slots[0]?.value || ""
    if (!chosen) { setErrors({ ...errs, slot: "Choose a slot" }); return }
    if (Object.keys(errs).length || f.website) return
    setBusy(true)
    const slot = chosen
    const id = newLeadId()
    const now = new Date().toISOString()
    const lead: Lead = {
      id, name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), city: f.city.trim() || "—",
      stage: "new", source: "counselling-form", counsellor: "Arjun R.", createdAt: now,
      level: f.level, field: f.field, destinations: preset ? [preset.country] : [], gpa: 0, ielts: null, budget: 0,
      intake: preset?.intakes[0] ?? "September", shortlist: preset ? [preset.id] : [], docs: {},
      tasks: [{ id: "t1", title: `Counselling session (${slot})`, due: slot.slice(0, 10), done: false }],
      timeline: [{ at: now, kind: "stage", text: `Counselling session requested for ${slot}` }],
      notes: f.message.trim(),
    }
    try {
      await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, name: lead.name, email: lead.email, phone: lead.phone, city: lead.city, source: "counselling-form", level: f.level, field: f.field, slot, message: f.message.trim() || undefined, programme: preset?.id }) })
    } catch { /* demo mode stores the lead locally regardless */ }
    localLeads.set((prev) => [lead, ...prev])
    notifications.show({ title: "Session requested", message: `We'll confirm ${slots.find((s) => s.value === slot)?.label ?? slot}`, color: "royal" })
    setDone({ id, slot: slots.find((s) => s.value === slot)?.label ?? slot })
    setBusy(false)
    window.scrollTo({ top: 0 })
  }

  if (done) {
    return (
      <Paper withBorder radius="xl" p="xl" data-testid="counselling-done">
        <Group gap="lg" wrap="nowrap" align="flex-start">
          <SpotCounsel size={80} />
          <Box>
            <Text className="pa-eyebrow">Session requested</Text>
            <Title order={2} mt={6}>{done.slot}</Title>
            <Text mt="sm" c="var(--pa-ink-soft)" maw={560}>A counsellor will confirm by email and phone. Your reference is <strong className="pa-num">{done.id}</strong>.</Text>
            <Text size="sm" c="dimmed" mt="sm">Sample site: nothing was sent to a real consultancy. The lead is stored in this browser and shows in the counsellor CRM.</Text>
            <Group mt="lg" gap="sm">
              <Button component={Link} href="/quiz" radius="xl">Take the eligibility quiz</Button>
              <Button component={Link} href="/crm" radius="xl" variant="default">See it in the CRM</Button>
            </Group>
          </Box>
        </Group>
      </Paper>
    )
  }

  return (
    <form onSubmit={submit} noValidate data-testid="counselling-form">
      <Stack gap="md">
        {preset && <Badge size="lg" variant="light" color="royal" radius="sm">About {preset.title}, {preset.institution}</Badge>}
        <TextInput label="Full name" size="md" value={f.name} onChange={(e) => setF({ ...f, name: e.currentTarget.value })} error={errors.name} data-testid="c-name" />
        <Grid gap="md">
          <Grid.Col span={{ base: 12, sm: 6 }}><TextInput label="Email" type="email" size="md" value={f.email} onChange={(e) => setF({ ...f, email: e.currentTarget.value })} error={errors.email} data-testid="c-email" /></Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}><TextInput label="Phone" type="tel" size="md" value={f.phone} onChange={(e) => setF({ ...f, phone: e.currentTarget.value })} error={errors.phone} data-testid="c-phone" /></Grid.Col>
        </Grid>
        <Grid gap="md">
          <Grid.Col span={{ base: 12, sm: 6 }}><TextInput label="City" size="md" value={f.city} onChange={(e) => setF({ ...f, city: e.currentTarget.value })} /></Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Preferred slot" size="md" data={slots} value={f.slot || (slots[0]?.value ?? null)} onChange={(v) => setF({ ...f, slot: v ?? "" })} allowDeselect={false} disabled={!slots.length} error={errors.slot} data-testid="c-slot" />
          </Grid.Col>
        </Grid>
        <Grid gap="md">
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Level" size="md" allowDeselect={false} value={f.level} onChange={(v) => setF({ ...f, level: (v ?? "masters") as Level })}
              data={(Object.keys(levelLabel) as Level[]).filter((l) => l !== "phd").map((l) => ({ value: l, label: levelLabel[l] }))} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Subject area" size="md" allowDeselect={false} value={f.field} onChange={(v) => setF({ ...f, field: (v ?? "computing") as Field })}
              data={(Object.keys(fieldLabel) as Field[]).map((x) => ({ value: x, label: fieldLabel[x] }))} />
          </Grid.Col>
        </Grid>
        <Textarea label="Anything you'd like to cover?" size="md" minRows={3} autosize value={f.message} onChange={(e) => setF({ ...f, message: e.currentTarget.value })} />
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} style={{ position: "absolute", left: -9999, width: 1, height: 1 }} />
        <Button type="submit" size="lg" radius="xl" loading={busy} data-testid="c-submit">Request this session</Button>
        <Text size="xs" c="dimmed">Free, about 30 minutes, by phone or video. {org.hours}.</Text>
      </Stack>
    </form>
  )
}
