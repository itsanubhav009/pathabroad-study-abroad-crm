"use client"

import { useState } from "react"
import { ActionIcon, Badge, Box, Button, Checkbox, CopyButton, Drawer, Group, List, Paper, Progress, Select, Stack, Tabs, Text, Textarea, Timeline, Tooltip } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { countryByCode, fieldLabel, levelLabel, programmes } from "@/lib/catalogue"
import { counsellors, docLabel, docsForStage, sourceLabel, STAGES, stageColor, stageLabel, templates, type DocKey, type Lead } from "@/lib/crm"
import { newId } from "@/lib/leads-store"

const dt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })
const d10 = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })

/** Fills {{placeholders}} in a template from the lead. */
function fill(body: string, lead: Lead) {
  const top = lead.destinations[0] ? countryByCode(lead.destinations[0])?.name : "your shortlist"
  const shortlist = lead.shortlist.map((id) => programmes.find((p) => p.id === id)).filter(Boolean).map((p) => `- ${p!.title}, ${p!.institution} (${p!.city})`).join("\n") || "- (shortlist to be agreed)"
  const institution = programmes.find((p) => p.id === lead.shortlist[0])?.institution ?? "the university"
  return body
    .replaceAll("{{name}}", lead.name.split(" ")[0])
    .replaceAll("{{counsellor}}", lead.counsellor)
    .replaceAll("{{topCountry}}", top ?? "your shortlist")
    .replaceAll("{{shortlist}}", shortlist)
    .replaceAll("{{institution}}", institution)
    .replaceAll("{{date}}", d10.format(new Date(Date.now() + 3 * 86400000)))
}

export function LeadDrawer({ lead, onClose, onPatch }: { lead: Lead | null; onClose: () => void; onPatch: (id: string, patch: Partial<Lead>) => void }) {
  const [note, setNote] = useState("")
  const [taskTitle, setTaskTitle] = useState("")
  if (!lead) return null

  const required = docsForStage[lead.stage]
  const have = required.filter((d) => lead.docs[d]).length
  const pct = required.length ? Math.round((have / required.length) * 100) : 100

  const log = (kind: Lead["timeline"][number]["kind"], text: string) =>
    onPatch(lead.id, { timeline: [...lead.timeline, { at: new Date().toISOString(), kind, text, by: lead.counsellor }] })

  return (
    <Drawer opened onClose={onClose} position="right" size="xl" title={<Group gap="sm"><Text fw={700} fz="lg">{lead.name}</Text><Badge color={stageColor[lead.stage]} variant="light">{stageLabel[lead.stage]}</Badge></Group>} data-testid="lead-drawer">
      <Stack gap="lg">
        <Paper withBorder radius="md" p="md">
          <Group justify="space-between" wrap="wrap" gap="sm">
            <Box>
              <Text fz="sm" c="dimmed" className="pa-num">{lead.id} · {sourceLabel[lead.source]}{lead.quizScore != null ? ` · quiz ${lead.quizScore}/100` : ""}</Text>
              <Text fz="sm" mt={4}>{lead.email} · <span className="pa-num">{lead.phone}</span> · {lead.city}</Text>
            </Box>
            <Select size="xs" w={150} label="Counsellor" data={counsellors} value={lead.counsellor} allowDeselect={false}
              onChange={(v) => v && onPatch(lead.id, { counsellor: v })} data-testid="assign-counsellor" />
          </Group>
          <Group gap={6} mt="md">
            <Badge variant="light" color="gray">{levelLabel[lead.level]}</Badge>
            <Badge variant="light" color="gray">{fieldLabel[lead.field]}</Badge>
            {lead.gpa > 0 && <Badge variant="light" color="gray" className="pa-num">CGPA {lead.gpa}</Badge>}
            <Badge variant="light" color="gray" className="pa-num">IELTS {lead.ielts ?? "—"}</Badge>
            {lead.budget > 0 && <Badge variant="light" color="gray" className="pa-num">₹{lead.budget}L</Badge>}
            <Badge variant="light" color="gray">{lead.intake}</Badge>
          </Group>
          <Group gap="xs" mt="md">
            {STAGES.map((s) => (
              <Button key={s} size="compact-xs" radius="xl" variant={s === lead.stage ? "filled" : "default"} data-testid="stage-button" data-stage={s}
                onClick={() => { onPatch(lead.id, { stage: s, timeline: [...lead.timeline, { at: new Date().toISOString(), kind: "stage", text: `Moved to ${stageLabel[s]}`, by: lead.counsellor }] }); notifications.show({ message: `${lead.name} moved to ${stageLabel[s]}` }) }}>
                {stageLabel[s]}
              </Button>
            ))}
          </Group>
        </Paper>

        <Tabs defaultValue="timeline" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="timeline">Timeline</Tabs.Tab>
            <Tabs.Tab value="docs">Documents <Text span fz="xs" c="dimmed" className="pa-num">{have}/{required.length}</Text></Tabs.Tab>
            <Tabs.Tab value="tasks">Tasks <Text span fz="xs" c="dimmed" className="pa-num">{lead.tasks.filter((t) => !t.done).length}</Text></Tabs.Tab>
            <Tabs.Tab value="templates">Templates</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="timeline" pt="md">
            <Timeline active={lead.timeline.length} bulletSize={16} lineWidth={2} data-testid="timeline">
              {[...lead.timeline].reverse().map((e, i) => (
                <Timeline.Item key={i} title={<Text fz="sm" fw={500} tt="capitalize">{e.kind}</Text>}>
                  <Text fz="sm">{e.text}</Text>
                  <Text fz="xs" c="dimmed" mt={2}>{dt.format(new Date(e.at))}{e.by ? ` · ${e.by}` : ""}</Text>
                </Timeline.Item>
              ))}
            </Timeline>
            <Textarea mt="lg" label="Add a note" minRows={2} autosize value={note} onChange={(e) => setNote(e.currentTarget.value)} data-testid="note-input" />
            <Button mt="sm" size="sm" radius="xl" disabled={!note.trim()} data-testid="add-note"
              onClick={() => { log("note", note.trim()); setNote(""); notifications.show({ message: "Note added" }) }}>Add note</Button>
          </Tabs.Panel>

          <Tabs.Panel value="docs" pt="md">
            <Text fz="sm" c="dimmed">Needed by the {stageLabel[lead.stage]} stage</Text>
            <Progress value={pct} mt="xs" radius="xl" color={pct === 100 ? "green" : "royal"} aria-label={`${have} of ${required.length} documents received`} />
            <Stack gap={6} mt="md">
              {(required.length ? required : (["passport", "transcripts"] as DocKey[])).map((d) => (
                <Checkbox key={d} label={docLabel[d]} checked={!!lead.docs[d]} data-testid="doc-check" data-doc={d}
                  onChange={(e) => { const next = { ...lead.docs, [d]: e.currentTarget.checked }; onPatch(lead.id, { docs: next, timeline: [...lead.timeline, { at: new Date().toISOString(), kind: "doc", text: `${docLabel[d]} ${e.currentTarget.checked ? "received" : "marked missing"}`, by: lead.counsellor }] }) }} />
              ))}
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="tasks" pt="md">
            <Stack gap={6}>
              {lead.tasks.map((t) => (
                <Group key={t.id} justify="space-between" wrap="nowrap">
                  <Checkbox label={t.title} checked={t.done} data-testid="task-check"
                    onChange={(e) => onPatch(lead.id, { tasks: lead.tasks.map((x) => (x.id === t.id ? { ...x, done: e.currentTarget.checked } : x)) })} />
                  <Text fz="xs" c="dimmed" className="pa-num">{d10.format(new Date(`${t.due}T00:00:00Z`))}</Text>
                </Group>
              ))}
              {lead.tasks.length === 0 && <Text fz="sm" c="dimmed">No tasks.</Text>}
            </Stack>
            <Group mt="lg" gap="xs" align="flex-end">
              <Textarea label="New task" autosize minRows={1} style={{ flex: 1 }} value={taskTitle} onChange={(e) => setTaskTitle(e.currentTarget.value)} data-testid="task-input" />
              <Button size="sm" radius="xl" disabled={!taskTitle.trim()} data-testid="add-task"
                onClick={() => { onPatch(lead.id, { tasks: [...lead.tasks, { id: newId("t"), title: taskTitle.trim(), due: new Date().toISOString().slice(0, 10), done: false }] }); setTaskTitle("") }}>Add</Button>
            </Group>
          </Tabs.Panel>

          <Tabs.Panel value="templates" pt="md">
            <Stack gap="sm">
              {templates.filter((t) => t.stage === lead.stage).concat(templates.filter((t) => t.stage !== lead.stage)).slice(0, 4).map((t) => {
                const body = fill(t.body, lead)
                return (
                  <Paper key={t.id} withBorder radius="md" p="md" data-testid="template">
                    <Group justify="space-between" wrap="nowrap">
                      <Group gap="xs">
                        <Badge size="sm" variant="light" color={t.channel === "whatsapp" ? "green" : "royal"}>{t.channel === "whatsapp" ? "WhatsApp" : "Email"}</Badge>
                        <Text fw={600} fz="sm">{t.name}</Text>
                        {t.stage === lead.stage && <Badge size="xs" color="sunny" c="var(--pa-ink)">Suggested</Badge>}
                      </Group>
                      <CopyButton value={body}>
                        {({ copied, copy }) => (
                          <Tooltip label={copied ? "Copied" : "Copy"}>
                            <ActionIcon variant="light" onClick={() => { copy(); log(t.channel === "whatsapp" ? "whatsapp" : "email", `${t.name} sent`) }} aria-label={`Copy ${t.name}`} data-testid="copy-template">
                              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h10v10H9zM5 15V5h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
                            </ActionIcon>
                          </Tooltip>
                        )}
                      </CopyButton>
                    </Group>
                    {t.subject && <Text fz="xs" c="dimmed" mt="xs">Subject: {fill(t.subject, lead)}</Text>}
                    <Text fz="sm" mt="xs" style={{ whiteSpace: "pre-line" }}>{body}</Text>
                  </Paper>
                )
              })}
            </Stack>
          </Tabs.Panel>
        </Tabs>

        {lead.shortlist.length > 0 && (
          <Paper withBorder radius="md" p="md">
            <Text fw={600} fz="sm">Shortlist</Text>
            <List mt="xs" spacing={4} size="sm">
              {lead.shortlist.map((id) => {
                const p = programmes.find((x) => x.id === id)
                return p ? <List.Item key={id}>{p.title} · {p.institution}</List.Item> : null
              })}
            </List>
          </Paper>
        )}
        {lead.notes && <Paper withBorder radius="md" p="md"><Text fw={600} fz="sm">Notes</Text><Text fz="sm" mt={4} style={{ whiteSpace: "pre-line" }}>{lead.notes}</Text></Paper>}
      </Stack>
    </Drawer>
  )
}
