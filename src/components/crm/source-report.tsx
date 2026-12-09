"use client"

import { BarChart, DonutChart } from "@mantine/charts"
import { Badge, Card, Grid, Group, Paper, Progress, SimpleGrid, Stack, Table, Text, Title } from "@mantine/core"
import { sourceLabel, STAGES, stageLabel, type Lead, type Source } from "@/lib/crm"

const SOURCES: Source[] = ["quiz", "counselling-form", "referral", "walk-in", "instagram"]
const COLORS: Record<Source, string> = { quiz: "royal.6", "counselling-form": "indigo.5", referral: "teal.6", "walk-in": "gray.5", instagram: "sunny.6" }

/** Which routes in produce leads that actually convert, and how far the quiz bands get. */
export function SourceReport({ leads }: { leads: Lead[] }) {
  const won = (l: Lead) => l.stage === "enrolled"
  const progressed = (l: Lead) => ["applied", "offer", "visa", "enrolled"].includes(l.stage)

  const bySource = SOURCES.map((s) => {
    const mine = leads.filter((l) => l.source === s)
    return {
      source: s,
      name: sourceLabel[s],
      leads: mine.length,
      applied: mine.filter(progressed).length,
      enrolled: mine.filter(won).length,
      rate: mine.length ? Math.round((mine.filter(progressed).length / mine.length) * 100) : 0,
    }
  }).filter((r) => r.leads > 0)

  const donut = bySource.map((r) => ({ name: r.name, value: r.leads, color: COLORS[r.source] }))

  const funnel = STAGES.map((s) => ({ stage: stageLabel[s], leads: leads.filter((l) => l.stage === s).length }))

  const quizLeads = leads.filter((l) => l.source === "quiz" && l.quizScore != null)
  const bands = [
    { band: "80–100", min: 80, max: 100 },
    { band: "60–79", min: 60, max: 79 },
    { band: "0–59", min: 0, max: 59 },
  ].map((b) => {
    const mine = quizLeads.filter((l) => l.quizScore! >= b.min && l.quizScore! <= b.max)
    return { ...b, leads: mine.length, progressed: mine.filter(progressed).length }
  })

  return (
    <Stack>
      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
        {[
          ["Leads", String(leads.length)],
          ["Past application", String(leads.filter(progressed).length)],
          ["Enrolled", String(leads.filter(won).length)],
          ["From the quiz", `${Math.round((leads.filter((l) => l.source === "quiz").length / Math.max(1, leads.length)) * 100)}%`],
        ].map(([k, v]) => (
          <Card key={k} withBorder radius="md" padding="md">
            <Text fz="xs" tt="uppercase" c="dimmed" style={{ letterSpacing: "0.1em" }}>{k}</Text>
            <Text className="pa-num" fz={28} fw={700} mt={4}>{v}</Text>
          </Card>
        ))}
      </SimpleGrid>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Paper withBorder radius="md" p="lg" h="100%">
            <Title order={3} fz="lg">Where leads come from</Title>
            <Group justify="center" mt="md">
              <DonutChart data={donut} size={180} thickness={28} withTooltip tooltipDataSource="segment" paddingAngle={2} />
            </Group>
            <Stack gap={4} mt="md">
              {bySource.map((r) => (
                <Group key={r.source} justify="space-between">
                  <Text fz="sm">{r.name}</Text>
                  <Text fz="sm" className="pa-num" c="dimmed">{r.leads}</Text>
                </Group>
              ))}
            </Stack>
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Paper withBorder radius="md" p="lg" h="100%">
            <Title order={3} fz="lg">Pipeline by stage</Title>
            <BarChart h={220} mt="md" data={funnel} dataKey="stage" series={[{ name: "leads", color: "royal.6", label: "Leads" }]} tickLine="y" gridAxis="y" withBarValueLabel />
          </Paper>
        </Grid.Col>
      </Grid>

      <Paper withBorder radius="md" p="lg">
        <Title order={3} fz="lg">Which quiz paths convert</Title>
        <Text fz="sm" c="dimmed" mt={4}>Leads grouped by their top match score when they finished the quiz.</Text>
        <Table mt="md" verticalSpacing="sm" data-testid="quiz-bands">
          <Table.Thead><Table.Tr><Table.Th>Top match score</Table.Th><Table.Th>Leads</Table.Th><Table.Th>Reached application</Table.Th><Table.Th>Rate</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {bands.map((b) => (
              <Table.Tr key={b.band}>
                <Table.Td><Badge variant="light" color={b.min >= 80 ? "green" : b.min >= 60 ? "royal" : "gray"}>{b.band}</Badge></Table.Td>
                <Table.Td className="pa-num">{b.leads}</Table.Td>
                <Table.Td className="pa-num">{b.progressed}</Table.Td>
                <Table.Td style={{ width: 180 }}>
                  <Progress value={b.leads ? (b.progressed / b.leads) * 100 : 0} radius="xl" color={b.min >= 80 ? "green" : "royal"} aria-label={`${b.progressed} of ${b.leads}`} />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
        <Text fz="xs" c="dimmed" mt="md">Sample pipeline: the numbers come from the seeded leads plus anything captured in this browser, so they are illustrative rather than a real conversion study.</Text>
      </Paper>

      <Paper withBorder radius="md" p="lg">
        <Title order={3} fz="lg">Source detail</Title>
        <Table mt="md" verticalSpacing="sm">
          <Table.Thead><Table.Tr><Table.Th>Source</Table.Th><Table.Th>Leads</Table.Th><Table.Th>Past application</Table.Th><Table.Th>Enrolled</Table.Th><Table.Th>Progress rate</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {bySource.map((r) => (
              <Table.Tr key={r.source}>
                <Table.Td>{r.name}</Table.Td>
                <Table.Td className="pa-num">{r.leads}</Table.Td>
                <Table.Td className="pa-num">{r.applied}</Table.Td>
                <Table.Td className="pa-num">{r.enrolled}</Table.Td>
                <Table.Td className="pa-num">{r.rate}%</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  )
}
