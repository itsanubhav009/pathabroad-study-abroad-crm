"use client"

import Link from "next/link"
import { Badge, Box, Button, Card, Grid, Group, List, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core"
import { ReviewsWidget } from "@/components/reviews-widget"
import { SpotCounsel, SpotMatch, SpotPlane, SpotQuiz, SpotVisa } from "@/components/spots"
import { countries } from "@/lib/catalogue"
import { org } from "@/lib/site"

const steps = [
  { Spot: SpotQuiz, t: "Take the eligibility quiz", d: "Eight questions about your marks, budget and intake. No sign-up, no phone number." },
  { Spot: SpotMatch, t: "See why each course fits", d: "Every match shows the reasoning: what you clear, what you don't, and what it costs a year." },
  { Spot: SpotCounsel, t: "Talk to a counsellor", d: "Book a free session. You arrive with a shortlist instead of a blank page." },
  { Spot: SpotVisa, t: "Apply, offer, visa", d: "We track documents and deadlines through to your visa and enrolment." },
]

export function HomeContent() {
  return (
    <>
      <Box className="pa-wash">
        <Grid className="pa-container" pt={{ base: 40, md: 72 }} pb={{ base: 48, md: 88 }} gap={48} align="center">
          <Grid.Col span={{ base: 12, lg: 7 }}>
            <Badge size="lg" radius="xl" color="sunny" c="var(--pa-ink)" fw={600}>Free eligibility check</Badge>
            <Title order={1} mt="lg">Find out where you actually get in.</Title>
            <Text mt="xl" fz={{ base: "lg", md: "xl" }} c="var(--pa-ink-soft)" maw={620}>
              Answer eight questions and see the countries and courses that match your marks, budget and intake, with the reasoning shown for every one. Then talk to a counsellor who already has your shortlist.
            </Text>
            <Group mt={36} gap="md">
              <Button component={Link} href="/quiz" size="lg" radius="xl" color="royal" data-testid="hero-quiz">Start the eligibility quiz</Button>
              <Button component={Link} href="/counselling" size="lg" radius="xl" variant="default">Book a counselling session</Button>
            </Group>
            <Group mt={40} gap={40}>
              {[["6", "destination countries"], ["18", "courses in the catalogue"], ["Free", "first counselling call"]].map(([n, l]) => (
                <Box key={l}>
                  <Text className="pa-num" fz={30} fw={700} lh={1.1}>{n}</Text>
                  <Text size="sm" c="dimmed">{l}</Text>
                </Box>
              ))}
            </Group>
          </Grid.Col>
          <Grid.Col span={{ base: 12, lg: 5 }}>
            <Paper radius="xl" p="xl" withBorder shadow="sm" bg="white">
              <Group gap="sm"><SpotPlane size={64} /><Text fw={600} fz="lg">A typical match</Text></Group>
              <Stack mt="lg" gap="md">
                {[
                  { c: "🇮🇪", t: "MSc Business Analytics, Dublin", s: "92% match", r: "Inside budget · September intake · 2-year stay back" },
                  { c: "🇬🇧", t: "MSc Data Science & AI, Leeds", s: "84% match", r: "One-year course · IELTS met · slightly over budget" },
                  { c: "🇩🇪", t: "MSc Computer Science, Munich", s: "61% match", r: "No tuition · needs 7.5 CGPA" },
                ].map((m) => (
                  <Paper key={m.t} withBorder radius="md" p="md">
                    <Group justify="space-between" wrap="nowrap" gap="xs">
                      <Text fw={600} fz="sm">{m.c} {m.t}</Text>
                      <Badge color={m.s.startsWith("9") ? "green" : m.s.startsWith("8") ? "royal" : "gray"} variant="light">{m.s}</Badge>
                    </Group>
                    <Text size="xs" c="dimmed" mt={6}>{m.r}</Text>
                  </Paper>
                ))}
              </Stack>
              <Text size="xs" c="dimmed" mt="md">Sample output. Your results depend on your own answers.</Text>
            </Paper>
          </Grid.Col>
        </Grid>
      </Box>

      <Box component="section" className="pa-container" py={{ base: 56, md: 88 }} aria-labelledby="how-h">
        <Text className="pa-eyebrow">How it works</Text>
        <Title order={2} mt="sm" id="how-h">Four steps, no guesswork.</Title>
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="xl" mt={40}>
          {steps.map(({ Spot, t, d }, i) => (
            <Card key={t} radius="lg" padding="lg" withBorder>
              <Spot size={96} />
              <Text className="pa-num" size="sm" c="royal" fw={700} mt="md">0{i + 1}</Text>
              <Title order={3} fz="xl" mt={4}>{t}</Title>
              <Text c="var(--pa-ink-soft)" mt="xs">{d}</Text>
            </Card>
          ))}
        </SimpleGrid>
      </Box>

      <Box component="section" style={{ background: "var(--pa-wash)" }} aria-labelledby="dest-h">
        <Box className="pa-container" py={{ base: 56, md: 88 }}>
          <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
            <Box>
              <Text className="pa-eyebrow">Destinations</Text>
              <Title order={2} mt="sm" id="dest-h">Six countries, compared honestly</Title>
            </Box>
            <Button component={Link} href="/destinations" variant="subtle" radius="xl">Full comparison</Button>
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg" mt={40}>
            {countries.map((c) => (
              <Card key={c.code} radius="lg" padding="lg" withBorder component={Link} href={`/destinations#${c.code}`} style={{ textDecoration: "none", color: "inherit" }}>
                <Group gap="sm">
                  <Text fz={30} aria-hidden="true">{c.flag}</Text>
                  <Title order={3} fz="xl">{c.name}</Title>
                </Group>
                <Text c="var(--pa-ink-soft)" mt="xs" fz="sm">{c.blurb}</Text>
                <Group mt="md" gap="xs">
                  <Badge variant="light" color="royal">₹{c.tuition[0]}–{c.tuition[1]}L tuition</Badge>
                  <Badge variant="light" color="gray">{c.psw} mo work rights</Badge>
                </Group>
              </Card>
            ))}
          </SimpleGrid>
        </Box>
      </Box>

      <Box component="section" className="pa-container" py={{ base: 56, md: 88 }} aria-labelledby="honest-h">
        <Grid gap={48} align="center">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Text className="pa-eyebrow">What we won&rsquo;t do</Text>
            <Title order={2} mt="sm" id="honest-h">No inflated promises.</Title>
            <List mt="lg" spacing="sm" icon={<ThemeIcon color="royal" radius="xl" size={22}><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></ThemeIcon>}>
              <List.Item>We don&rsquo;t quote visa success rates. They depend on your file, not on us.</List.Item>
              <List.Item>We show the courses you&rsquo;re a stretch for, and say why.</List.Item>
              <List.Item>Costs are shown as a yearly range covering tuition and living, not tuition alone.</List.Item>
              <List.Item>No commission-led steering: the ranking logic is on the results page for you to read.</List.Item>
            </List>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Paper radius="xl" p="xl" withBorder bg="var(--pa-wash-sun)" style={{ borderColor: "#F2DFA8" }}>
              <Title order={3} fz="xl">Counsellors, not salespeople</Title>
              <Text mt="sm" c="var(--pa-ink-soft)">{org.counsellorsCount} counsellors work from {org.office}. Your first session is free and you leave with a written shortlist whether or not you sign up.</Text>
              <Button component={Link} href="/counselling" mt="lg" radius="xl" color="royal">Book a session</Button>
            </Paper>
          </Grid.Col>
        </Grid>
      </Box>

      <Box className="pa-container" pb={{ base: 56, md: 88 }}><ReviewsWidget /></Box>
    </>
  )
}
