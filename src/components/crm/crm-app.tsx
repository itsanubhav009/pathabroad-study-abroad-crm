"use client"

import { useMemo, useState } from "react"
import { Alert, Badge, Box, Button, Card, Checkbox, Group, Paper, SegmentedControl, Select, Stack, Table, Tabs, Text, TextInput, Title } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { counsellors, sourceLabel, stageColor, stageLabel, type Lead, type Stage } from "@/lib/crm"
import { leadEdits, localLeads, mergeLeads } from "@/lib/leads-store"
import { useHydrated, useToday } from "@/lib/store"
import { Kanban } from "./kanban"
import { LeadDrawer } from "./lead-drawer"
import { SourceReport } from "./source-report"

const d10 = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })

export function CrmApp() {
  const hydrated = useHydrated()
  const today = useToday() ?? "2026-12-09"
  const local = localLeads.useValue()
  const edits = leadEdits.useValue()
  const leads = useMemo(() => mergeLeads(local, edits), [local, edits])

  const [tab, setTab] = useState("pipeline")
  const [openId, setOpenId] = useState<string | null>(null)
  const [who, setWho] = useState<string>("all")
  const [q, setQ] = useState("")

  const patch = (id: string, p: Partial<Lead>) => leadEdits.set((prev) => ({ ...prev, [id]: { ...(prev[id] ?? {}), ...p } }))
  const move = (id: string, stage: Stage) => {
    const lead = leads.find((l) => l.id === id)
    if (!lead) return
    patch(id, { stage, timeline: [...lead.timeline, { at: new Date().toISOString(), kind: "stage", text: `Moved to ${stageLabel[stage]}`, by: lead.counsellor }] })
    notifications.show({ message: `${lead.name} → ${stageLabel[stage]}`, color: "royal" })
  }

  const filtered = leads.filter((l) => (who === "all" || l.counsellor === who) && (!q || `${l.name} ${l.id} ${l.city} ${l.email}`.toLowerCase().includes(q.toLowerCase())))

  const dueToday = leads.flatMap((l) => l.tasks.filter((t) => !t.done && t.due <= today).map((t) => ({ lead: l, task: t }))).sort((a, b) => a.task.due.localeCompare(b.task.due))

  const open = leads.find((l) => l.id === openId) ?? null

  return (
    <Box className="pa-container" py={{ base: 24, md: 40 }}>
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
        <Box>
          <Text className="pa-eyebrow">Counsellor CRM</Text>
          <Title order={1} fz={{ base: 30, md: 40 }} mt={6}>Pipeline</Title>
        </Box>
        <Group gap="sm">
          <TextInput placeholder="Search leads" value={q} onChange={(e) => setQ(e.currentTarget.value)} w={{ base: "100%", sm: 220 }} data-testid="crm-search" aria-label="Search leads" />
          <Select data={[{ value: "all", label: "All counsellors" }, ...counsellors.map((c) => ({ value: c, label: c }))]} value={who} onChange={(v) => setWho(v ?? "all")} allowDeselect={false} w={190} aria-label="Filter by counsellor" />
        </Group>
      </Group>

      <Alert mt="lg" color="royal" variant="light" radius="md" title="Demo CRM">
        Changes save in this browser only. Leads from the quiz and the counselling form appear here straight away. A live consultancy adds sign-in and a database.
      </Alert>

      <Tabs value={tab} onChange={(v) => setTab(v ?? "pipeline")} mt="lg" keepMounted={false}>
        <Tabs.List>
          <Tabs.Tab value="pipeline" data-testid="tab-pipeline">Pipeline</Tabs.Tab>
          <Tabs.Tab value="today" data-testid="tab-today">Due today {hydrated && dueToday.length > 0 && <Badge size="xs" color="sunny" c="var(--pa-ink)" ml={6}>{dueToday.length}</Badge>}</Tabs.Tab>
          <Tabs.Tab value="report" data-testid="tab-report">Source report</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="pipeline" pt="lg">
          <Text fz="sm" c="dimmed" mb="sm">Drag a card to move it through the pipeline, or double-click to open the lead.</Text>
          <Kanban leads={filtered} onMove={move} onOpen={setOpenId} />
          <Paper withBorder radius="md" mt="lg" p={0}>
            <Table verticalSpacing="sm" striped data-testid="lead-table">
              <Table.Thead>
                <Table.Tr><Table.Th>Lead</Table.Th><Table.Th>Stage</Table.Th><Table.Th visibleFrom="sm">Source</Table.Th><Table.Th visibleFrom="sm">Counsellor</Table.Th><Table.Th>Open</Table.Th></Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {filtered.map((l) => (
                  <Table.Tr key={l.id} data-testid="lead-row" data-lead={l.id}>
                    <Table.Td><Text fw={600} fz="sm">{l.name}</Text><Text fz="xs" c="dimmed" className="pa-num">{l.id} · {l.city}</Text></Table.Td>
                    <Table.Td><Badge color={stageColor[l.stage]} variant="light">{stageLabel[l.stage]}</Badge></Table.Td>
                    <Table.Td visibleFrom="sm"><Text fz="sm">{sourceLabel[l.source]}</Text></Table.Td>
                    <Table.Td visibleFrom="sm"><Text fz="sm">{l.counsellor}</Text></Table.Td>
                    <Table.Td><Button size="compact-sm" variant="light" radius="xl" onClick={() => setOpenId(l.id)} data-testid="open-lead">Open</Button></Table.Td>
                  </Table.Tr>
                ))}
                {filtered.length === 0 && <Table.Tr><Table.Td colSpan={5}><Text ta="center" c="dimmed" py="lg">No leads match.</Text></Table.Td></Table.Tr>}
              </Table.Tbody>
            </Table>
          </Paper>
        </Tabs.Panel>

        <Tabs.Panel value="today" pt="lg">
          {dueToday.length === 0 ? (
            <Paper withBorder radius="md" p="xl"><Text ta="center" c="dimmed">Nothing due. Everything is up to date.</Text></Paper>
          ) : (
            <Stack gap="sm" data-testid="due-list">
              {dueToday.map(({ lead, task }) => (
                <Card key={`${lead.id}-${task.id}`} withBorder radius="md" padding="md">
                  <Group justify="space-between" wrap="wrap" gap="sm">
                    <Group gap="md" wrap="nowrap">
                      <Checkbox checked={task.done} aria-label={`Mark "${task.title}" done`} data-testid="due-check"
                        onChange={() => patch(lead.id, { tasks: lead.tasks.map((t) => (t.id === task.id ? { ...t, done: true } : t)) })} />
                      <Box>
                        <Text fw={600} fz="sm">{task.title}</Text>
                        <Text fz="xs" c="dimmed">{lead.name} · {lead.id} · {lead.counsellor}</Text>
                      </Box>
                    </Group>
                    <Group gap="sm">
                      <Badge color={task.due < today ? "red" : "sunny"} c={task.due < today ? undefined : "var(--pa-ink)"} variant="light" className="pa-num">
                        {task.due < today ? "Overdue" : "Today"} · {d10.format(new Date(`${task.due}T00:00:00Z`))}
                      </Badge>
                      <Button size="compact-sm" variant="light" radius="xl" onClick={() => setOpenId(lead.id)}>Open lead</Button>
                    </Group>
                  </Group>
                </Card>
              ))}
            </Stack>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="report" pt="lg">
          <SourceReport leads={leads} />
        </Tabs.Panel>
      </Tabs>

      <LeadDrawer lead={open} onClose={() => setOpenId(null)} onPatch={patch} />
      <Group mt="xl" gap="sm">
        <SegmentedControl size="xs" value="browser" data={[{ value: "browser", label: "Stored in this browser" }]} readOnly />
        <Button size="compact-xs" variant="subtle" c="dimmed" onClick={() => { localLeads.set([]); leadEdits.set({}); notifications.show({ message: "Demo data reset" }) }}>Reset demo data</Button>
      </Group>
    </Box>
  )
}
