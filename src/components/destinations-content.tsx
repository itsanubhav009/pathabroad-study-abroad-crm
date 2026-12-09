"use client"

import Link from "next/link"
import { Badge, Box, Button, Card, Grid, Group, List, Paper, SimpleGrid, Stack, Table, Text, Title } from "@mantine/core"
import { countries, programmes } from "@/lib/catalogue"
import { SpotPlane } from "@/components/spots"

export function DestinationsContent() {
  return (
    <>
      <Box className="pa-wash">
        <Box className="pa-container" pt={{ base: 40, md: 64 }} pb={{ base: 32, md: 48 }}>
          <Text className="pa-eyebrow">Destinations</Text>
          <Title order={1} mt="sm">Six countries, side by side.</Title>
          <Text mt="md" fz="lg" c="var(--pa-ink-soft)" maw={720}>Costs are yearly ranges in Indian rupees, covering a typical public or mid-tier institution. Figures are sample content for a demonstration site; always check the university and the official visa guidance.</Text>
        </Box>
      </Box>

      <Box className="pa-container" py={{ base: 40, md: 64 }}>
        <Title order={2} fz="xl">At a glance</Title>
        <Table.ScrollContainer minWidth={760} mt="md">
          <Table striped withTableBorder verticalSpacing="md" data-testid="compare-table">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Country</Table.Th>
                <Table.Th>Tuition / year</Table.Th>
                <Table.Th>Living / year</Table.Th>
                <Table.Th>Post-study work</Table.Th>
                <Table.Th>Min IELTS</Table.Th>
                <Table.Th>Intakes</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {countries.map((c) => (
                <Table.Tr key={c.code}>
                  <Table.Td><Text fw={600}>{c.flag} {c.name}</Text></Table.Td>
                  <Table.Td className="pa-num">₹{c.tuition[0]}–{c.tuition[1]}L</Table.Td>
                  <Table.Td className="pa-num">₹{c.living[0]}–{c.living[1]}L</Table.Td>
                  <Table.Td className="pa-num">{c.psw} months</Table.Td>
                  <Table.Td className="pa-num">{c.minIelts}</Table.Td>
                  <Table.Td>{c.intakes.join(", ")}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Box>

      <Box className="pa-container" pb={{ base: 40, md: 64 }}>
        <Stack gap={40}>
          {countries.map((c) => {
            const theirs = programmes.filter((p) => p.country === c.code)
            return (
              <Card key={c.code} id={c.code} withBorder radius="lg" padding="xl" style={{ scrollMarginTop: 96 }}>
                <Grid gap={32}>
                  <Grid.Col span={{ base: 12, md: 5 }}>
                    <Group gap="sm"><Text fz={34} aria-hidden="true">{c.flag}</Text><Title order={2} fz={28}>{c.name}</Title></Group>
                    <Text mt="sm" c="var(--pa-ink-soft)">{c.blurb}</Text>
                    <List mt="md" spacing={6} size="sm">
                      {c.strengths.map((s) => <List.Item key={s}>{s}</List.Item>)}
                    </List>
                    <Paper withBorder radius="md" p="sm" mt="md" bg="var(--pa-wash)">
                      <Text size="sm"><strong>Visa:</strong> {c.visaNote}</Text>
                    </Paper>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, md: 7 }}>
                    <Text fw={600}>Courses in our catalogue</Text>
                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm" mt="sm">
                      {theirs.map((p) => (
                        <Paper key={p.id} withBorder radius="md" p="md">
                          <Text fw={600} fz="sm">{p.title}</Text>
                          <Text size="xs" c="dimmed" mt={2}>{p.institution} · {p.city}</Text>
                          <Group gap={6} mt="sm">
                            <Badge size="sm" variant="light" color="royal" className="pa-num">{p.tuition === 0 ? "No tuition" : `₹${p.tuition}L`}</Badge>
                            <Badge size="sm" variant="light" color="gray" className="pa-num">{p.months} mo</Badge>
                            {p.scholarship && <Badge size="sm" variant="light" color="sunny" c="var(--pa-ink)">Scholarship</Badge>}
                          </Group>
                        </Paper>
                      ))}
                    </SimpleGrid>
                  </Grid.Col>
                </Grid>
              </Card>
            )
          })}
        </Stack>
      </Box>

      <Box className="pa-container" pb={{ base: 48, md: 80 }}>
        <Paper withBorder radius="xl" p="xl" bg="var(--pa-wash-sun)" style={{ borderColor: "#F2DFA8" }}>
          <Group justify="space-between" wrap="wrap" gap="lg">
            <Group gap="lg" wrap="nowrap">
              <SpotPlane size={72} />
              <Box>
                <Title order={2} fz={26}>Not sure which fits?</Title>
                <Text c="var(--pa-ink-soft)" mt={4}>The quiz narrows six countries to a shortlist in about two minutes.</Text>
              </Box>
            </Group>
            <Button component={Link} href="/quiz" size="lg" radius="xl" color="royal">Take the quiz</Button>
          </Group>
        </Paper>
      </Box>
    </>
  )
}
