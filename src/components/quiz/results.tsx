"use client"

import Link from "next/link"
import { Accordion, Badge, Box, Button, Card, Grid, Group, List, Paper, Progress, SimpleGrid, Text, ThemeIcon, Title } from "@mantine/core"
import { countryByCode, fieldLabel, levelLabel } from "@/lib/catalogue"
import { matchCountries, type Match, type QuizAnswers } from "@/lib/match"
import { SpotMatch } from "@/components/spots"

const VERDICT = {
  strong: { label: "Strong match", color: "green" },
  possible: { label: "Possible", color: "royal" },
  stretch: { label: "A stretch", color: "gray" },
} as const

function Tick({ ok }: { ok: boolean }) {
  return (
    <ThemeIcon size={20} radius="xl" color={ok ? "green" : "gray"} variant="light">
      {ok
        ? <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
        : <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>}
    </ThemeIcon>
  )
}

export function Results({ answers, matches, leadRef }: { answers: QuizAnswers; matches: Match[]; leadRef?: string }) {
  const top = matches.slice(0, 8)
  const byCountry = matchCountries(answers, matches).filter((c) => c.best > 0).slice(0, 4)

  return (
    <Box className="pa-container" py={{ base: 28, md: 48 }} data-testid="quiz-results">
      <Group gap="lg" align="flex-start" wrap="nowrap">
        <SpotMatch size={88} />
        <Box>
          <Text className="pa-eyebrow">Your results</Text>
          <Title order={1} fz={{ base: 32, md: 44 }} mt={4}>{matches.filter((m) => m.verdict !== "stretch").length} courses look realistic for you.</Title>
          <Text mt="sm" c="var(--pa-ink-soft)" maw={720}>
            Ranked on your {levelLabel[answers.level].toLowerCase()} in {fieldLabel[answers.field]}, a CGPA of {answers.gpa}, {answers.ielts == null ? "no IELTS yet" : `IELTS ${answers.ielts}`} and a ₹{answers.budget}L yearly budget. Every row shows the reasoning.
          </Text>
          {leadRef && <Badge mt="md" variant="light" color="royal" size="lg">Saved as {leadRef} for a counsellor</Badge>}
        </Box>
      </Group>

      <Title order={2} fz="xl" mt={48}>Countries worth a look</Title>
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md" mt="md">
        {byCountry.map(({ country, best, count, affordable }) => (
          <Card key={country.code} withBorder radius="lg" padding="lg" data-testid="country-card">
            <Group gap="xs"><Text fz={26} aria-hidden="true">{country.flag}</Text><Title order={3} fz="lg">{country.name}</Title></Group>
            <Progress value={best} mt="md" radius="xl" color={best >= 78 ? "green" : "royal"} aria-label={`Best match ${best} out of 100`} />
            <Text size="sm" c="dimmed" mt="xs" className="pa-num">{best}/100 best match · {count} realistic</Text>
            <Text size="sm" mt="sm" c={affordable ? "#206B30" : "dimmed"}>{affordable ? "Within your budget" : "Above your budget"}</Text>
            <Text size="xs" c="dimmed" mt="xs">{country.psw} months of post-study work · {country.strengths[0]}</Text>
          </Card>
        ))}
      </SimpleGrid>

      <Title order={2} fz="xl" mt={56}>Courses, with the reasoning</Title>
      <Accordion variant="separated" radius="lg" mt="md" multiple defaultValue={[top[0]?.programme.id ?? ""]} data-testid="match-list">
        {top.map((m) => {
          const c = countryByCode(m.programme.country)!
          return (
            <Accordion.Item key={m.programme.id} value={m.programme.id} data-testid="match-row">
              <Accordion.Control>
                <Grid align="center" gap="sm">
                  <Grid.Col span={{ base: 12, sm: 7 }}>
                    <Text fw={600}>{c.flag} {m.programme.title}</Text>
                    <Text size="sm" c="dimmed">{m.programme.institution} · {m.programme.city} · {m.programme.months} months</Text>
                  </Grid.Col>
                  <Grid.Col span={{ base: 6, sm: 2 }}><Text size="sm" className="pa-num">₹{m.yearCost}L / year</Text></Grid.Col>
                  <Grid.Col span={{ base: 6, sm: 3 }}>
                    <Group gap="xs" justify="flex-end">
                      <Badge color={VERDICT[m.verdict].color} variant="light" data-testid="verdict">{VERDICT[m.verdict].label}</Badge>
                      <Text size="sm" fw={600} className="pa-num" data-testid="score">{m.score}</Text>
                    </Group>
                  </Grid.Col>
                </Grid>
              </Accordion.Control>
              <Accordion.Panel>
                <List spacing={8} data-testid="reasons">
                  {m.reasons.map((r, i) => (
                    <List.Item key={i} icon={<Tick ok={r.ok} />}>
                      <Text size="sm" c={r.ok ? undefined : "var(--pa-ink-soft)"}>{r.text}</Text>
                    </List.Item>
                  ))}
                </List>
                <Group mt="lg" gap="sm">
                  <Button component={Link} href={`/counselling?programme=${m.programme.id}`} size="sm" radius="xl">Discuss this course</Button>
                  <Text size="xs" c="dimmed">Entry requirements are sample content for a demonstration site.</Text>
                </Group>
              </Accordion.Panel>
            </Accordion.Item>
          )
        })}
      </Accordion>

      <Paper withBorder radius="lg" p="xl" mt={40} bg="var(--pa-wash)">
        <Title order={2} fz="xl">How this ranking works</Title>
        <Text mt="sm" c="var(--pa-ink-soft)" maw={760}>
          Each course starts at zero and earns points: level match (26), subject (22), your shortlisted country (16), entry CGPA (14), budget (16), IELTS (12), intake (8), work rights (10) and a scholarship (4). Anything a course fails is listed too. Nothing is weighted by commission, and no course is hidden from you.
        </Text>
        <Group mt="lg" gap="sm">
          <Button component={Link} href="/counselling" radius="xl" color="royal">Book a free counselling session</Button>
          <Button component={Link} href="/quiz" radius="xl" variant="default">Change my answers</Button>
        </Group>
      </Paper>
    </Box>
  )
}
