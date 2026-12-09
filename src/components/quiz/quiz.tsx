"use client"

import Link from "next/link"
import { useState } from "react"
import { Badge, Box, Button, Chip, Grid, Group, NumberInput, Paper, Progress, SegmentedControl, Select, Stack, Stepper, Text, TextInput, Title } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { countries, fieldLabel, levelLabel, type CountryCode, type Field, type Level } from "@/lib/catalogue"
import { matchProgrammes, percentToGpa, type QuizAnswers } from "@/lib/match"
import { SpotQuiz } from "@/components/spots"

const INTAKES = ["September", "January", "February", "October", "May", "July", "April"]

export type QuizDraft = QuizAnswers & { gpaMode: "cgpa" | "percent"; gpaInput: number; noIelts: boolean }

export const defaultDraft: QuizDraft = {
  destinations: [], level: "masters", field: "computing", gpa: 7.5, gpaMode: "cgpa", gpaInput: 7.5,
  ielts: 6.5, noIelts: false, budget: 30, intake: "September", workAfter: "essential",
}

const STEP_TITLES = ["Destination", "Course", "Marks", "Budget & intake", "You"]

export function Quiz({ onDone }: { onDone: (a: QuizAnswers, lead: { name: string; email: string; phone: string; city: string }) => void }) {
  const [step, setStep] = useState(0)
  const [d, setD] = useState<QuizDraft>(defaultDraft)
  const [me, setMe] = useState({ name: "", email: "", phone: "", city: "", website: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (patch: Partial<QuizDraft>) => setD((prev) => ({ ...prev, ...patch }))

  const gpa = d.gpaMode === "percent" ? percentToGpa(d.gpaInput) : d.gpaInput
  const answers: QuizAnswers = { ...d, gpa, ielts: d.noIelts ? null : d.ielts }
  const preview = matchProgrammes(answers).filter((m) => m.verdict !== "stretch").length

  function finish() {
    const errs: Record<string, string> = {}
    if (me.name.trim().length < 2) errs.name = "Enter your name"
    if (!/^\S+@\S+\.\S+$/.test(me.email)) errs.email = "Enter a valid email address"
    if (!/^[+\d][\d\s()-]{5,}$/.test(me.phone.trim())) errs.phone = "Enter a phone number"
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (me.website) return // honeypot
    onDone(answers, { name: me.name.trim(), email: me.email.trim(), phone: me.phone.trim(), city: me.city.trim() })
  }

  const next = () => setStep((s) => Math.min(4, s + 1))
  const back = () => setStep((s) => Math.max(0, s - 1))

  return (
    <Box className="pa-container" py={{ base: 28, md: 48 }}>
      <Grid gap={40}>
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Stepper active={step} onStepClick={setStep} allowNextStepsSelect={false} size="sm" data-testid="quiz-stepper">
            {STEP_TITLES.map((t) => <Stepper.Step key={t} label={t} />)}
          </Stepper>

          <Box mt={40} data-testid={`step-${step}`}>
            {step === 0 && (
              <Stack gap="lg">
                <Box><Title order={2}>Where are you thinking of?</Title><Text c="dimmed" mt="xs">Pick as many as you like, or none if you&rsquo;re open.</Text></Box>
                <Chip.Group multiple value={d.destinations} onChange={(v) => set({ destinations: v as CountryCode[] })}>
                  <Group gap="sm">
                    {countries.map((c) => (
                      <Box key={c.code} data-testid="dest-chip" data-code={c.code}>
                        <Chip value={c.code} size="lg" radius="xl">{c.flag} {c.name}</Chip>
                      </Box>
                    ))}
                  </Group>
                </Chip.Group>
                <Box>
                  <Text fw={500} mb="xs">How important is working there after the course?</Text>
                  <SegmentedControl fullWidth size="md" radius="xl" value={d.workAfter} onChange={(v) => set({ workAfter: v as QuizAnswers["workAfter"] })}
                    data={[{ value: "essential", label: "Essential" }, { value: "nice", label: "Nice to have" }, { value: "no", label: "Not a factor" }]} />
                </Box>
              </Stack>
            )}

            {step === 1 && (
              <Stack gap="lg">
                <Box><Title order={2}>What do you want to study?</Title><Text c="dimmed" mt="xs">We&rsquo;ll match the level and the subject area.</Text></Box>
                <Box>
                  <Text fw={500} mb="xs">Level</Text>
                  <SegmentedControl fullWidth size="md" radius="xl" value={d.level} onChange={(v) => set({ level: v as Level })}
                    data={(Object.keys(levelLabel) as Level[]).filter((l) => l !== "phd").map((l) => ({ value: l, label: levelLabel[l] }))} />
                </Box>
                <Box>
                  <Text fw={500} mb="xs">Subject area</Text>
                  <Group gap="sm">
                    {(Object.keys(fieldLabel) as Field[]).map((f) => (
                      <Button key={f} variant={d.field === f ? "filled" : "default"} radius="xl" size="md" onClick={() => set({ field: f })} data-testid="field-option">{fieldLabel[f]}</Button>
                    ))}
                  </Group>
                </Box>
              </Stack>
            )}

            {step === 2 && (
              <Stack gap="lg">
                <Box><Title order={2}>Your marks</Title><Text c="dimmed" mt="xs">Enter whichever you have. We convert percentages at the standard 9.5 divisor.</Text></Box>
                <SegmentedControl value={d.gpaMode} onChange={(v) => set({ gpaMode: v as "cgpa" | "percent", gpaInput: v === "percent" ? 72 : 7.5 })} radius="xl" size="md"
                  data={[{ value: "cgpa", label: "CGPA (out of 10)" }, { value: "percent", label: "Percentage" }]} />
                <NumberInput label={d.gpaMode === "cgpa" ? "Your CGPA" : "Your percentage"} size="md" min={0} max={d.gpaMode === "cgpa" ? 10 : 100}
                  step={d.gpaMode === "cgpa" ? 0.1 : 1} decimalScale={d.gpaMode === "cgpa" ? 2 : 0} value={d.gpaInput}
                  onChange={(v) => set({ gpaInput: typeof v === "number" ? v : Number(v) || 0 })} data-testid="gpa-input"
                  description={d.gpaMode === "percent" ? `That's about ${percentToGpa(d.gpaInput)} CGPA` : undefined} />
                <Box>
                  <Group justify="space-between" align="flex-end" mb="xs">
                    <Text fw={500}>IELTS (overall band)</Text>
                    <Button variant={d.noIelts ? "filled" : "subtle"} size="compact-sm" radius="xl" onClick={() => set({ noIelts: !d.noIelts })} data-testid="no-ielts">
                      {d.noIelts ? "I have taken it" : "Not taken yet"}
                    </Button>
                  </Group>
                  <NumberInput size="md" min={4} max={9} step={0.5} decimalScale={1} disabled={d.noIelts} value={d.ielts ?? 6.5}
                    onChange={(v) => set({ ielts: typeof v === "number" ? v : Number(v) || 0 })} data-testid="ielts-input" />
                </Box>
              </Stack>
            )}

            {step === 3 && (
              <Stack gap="lg">
                <Box><Title order={2}>Budget and intake</Title><Text c="dimmed" mt="xs">Budget is per year, covering tuition and living costs together.</Text></Box>
                <NumberInput label="Yearly budget (₹ lakh)" size="md" min={5} max={80} step={1} value={d.budget} prefix="₹" suffix="L"
                  onChange={(v) => set({ budget: typeof v === "number" ? v : Number(v) || 0 })} data-testid="budget-input" />
                <Select label="Preferred intake" size="md" data={INTAKES} value={d.intake} onChange={(v) => set({ intake: v ?? "September" })} allowDeselect={false} data-testid="intake-select" />
                <Paper withBorder radius="md" p="md" bg="var(--pa-wash)">
                  <Text size="sm">On your answers so far, <strong className="pa-num" data-testid="preview-count">{preview}</strong> {preview === 1 ? "course looks" : "courses look"} like a realistic fit.</Text>
                </Paper>
              </Stack>
            )}

            {step === 4 && (
              <Stack gap="lg">
                <Box><Title order={2}>Where should we send your results?</Title><Text c="dimmed" mt="xs">Your results appear on the next screen either way. These details let a counsellor follow up.</Text></Box>
                <TextInput label="Full name" size="md" value={me.name} onChange={(e) => setMe({ ...me, name: e.currentTarget.value })} error={errors.name} data-testid="q-name" />
                <Grid gap="md">
                  <Grid.Col span={{ base: 12, sm: 6 }}><TextInput label="Email" type="email" size="md" value={me.email} onChange={(e) => setMe({ ...me, email: e.currentTarget.value })} error={errors.email} data-testid="q-email" /></Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}><TextInput label="Phone" type="tel" size="md" value={me.phone} onChange={(e) => setMe({ ...me, phone: e.currentTarget.value })} error={errors.phone} data-testid="q-phone" /></Grid.Col>
                </Grid>
                <TextInput label="City" size="md" value={me.city} onChange={(e) => setMe({ ...me, city: e.currentTarget.value })} />
                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={me.website} onChange={(e) => setMe({ ...me, website: e.target.value })} style={{ position: "absolute", left: -9999, width: 1, height: 1 }} />
                <Text size="xs" c="dimmed">Sample site: nothing is sent to a real consultancy. The lead is stored in this browser so it appears in the counsellor CRM.</Text>
              </Stack>
            )}
          </Box>

          <Group mt={40} gap="sm">
            {step > 0 && <Button variant="default" size="md" radius="xl" onClick={back} data-testid="quiz-back">Back</Button>}
            {step < 4
              ? <Button size="md" radius="xl" onClick={next} data-testid="quiz-next">Continue</Button>
              : <Button size="md" radius="xl" color="sunny" c="var(--pa-ink)" fw={600} onClick={finish} data-testid="quiz-finish">See my results</Button>}
            <Button variant="subtle" size="md" radius="xl" c="dimmed" onClick={() => { notifications.show({ message: "Quiz cleared" }); setD(defaultDraft); setStep(0) }}>Start over</Button>
          </Group>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Paper withBorder radius="lg" p="lg" pos={{ lg: "sticky" }} top={96}>
            <Group justify="space-between"><Text fw={600}>Your answers</Text><SpotQuiz size={48} /></Group>
            <Progress value={(step / 4) * 100} mt="md" radius="xl" color="royal" aria-label="Quiz progress" />
            <Stack gap={6} mt="lg">
              {[
                ["Destinations", d.destinations.length ? d.destinations.map((c) => countries.find((x) => x.code === c)!.name).join(", ") : "Open to anywhere"],
                ["Level", levelLabel[d.level]],
                ["Subject", fieldLabel[d.field]],
                ["CGPA", String(gpa)],
                ["IELTS", d.noIelts ? "Not taken" : String(d.ielts)],
                ["Budget", `₹${d.budget}L a year`],
                ["Intake", d.intake],
              ].map(([k, v]) => (
                <Group key={k} justify="space-between" gap="xs" wrap="nowrap">
                  <Text size="sm" c="dimmed">{k}</Text>
                  <Text size="sm" fw={500} ta="right">{v}</Text>
                </Group>
              ))}
            </Stack>
            <Badge mt="lg" variant="light" color="royal" size="lg" radius="sm">{preview} realistic {preview === 1 ? "match" : "matches"}</Badge>
            <Text size="xs" c="dimmed" mt="md">No account needed. <Link href="/counselling">Prefer to talk first?</Link></Text>
          </Paper>
        </Grid.Col>
      </Grid>
    </Box>
  )
}
