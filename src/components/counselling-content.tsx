"use client"

import { Suspense } from "react"
import { Box, Grid, List, Paper, Text, ThemeIcon, Title } from "@mantine/core"
import { CounsellingForm } from "@/components/counselling-form"
import { SpotCounsel } from "@/components/spots"
import { org } from "@/lib/site"

export function CounsellingContent() {
  return (
    <>
      <Box className="pa-wash">
        <Box className="pa-container" pt={{ base: 40, md: 64 }} pb={{ base: 24, md: 40 }}>
          <Text className="pa-eyebrow">Counselling</Text>
          <Title order={1} mt="sm">Book a free session.</Title>
          <Text mt="md" fz="lg" c="var(--pa-ink-soft)" maw={680}>Thirty minutes with a counsellor who reads your answers before the call. You leave with a written shortlist, whether or not you go on to apply through us.</Text>
        </Box>
      </Box>
      <Box className="pa-container" py={{ base: 32, md: 56 }}>
        <Grid gap={48}>
          <Grid.Col span={{ base: 12, lg: 7 }}>
            <Suspense fallback={<div style={{ minHeight: 480 }} />}><CounsellingForm /></Suspense>
          </Grid.Col>
          <Grid.Col span={{ base: 12, lg: 5 }}>
            <Paper withBorder radius="lg" p="xl">
              <SpotCounsel size={72} />
              <Title order={2} fz="xl" mt="md">What happens on the call</Title>
              <List mt="md" spacing="sm" icon={<ThemeIcon size={20} radius="xl" color="royal" variant="light"><svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></ThemeIcon>}>
                <List.Item>We go through your marks, budget and intake honestly.</List.Item>
                <List.Item>You get a shortlist with the reasoning written down.</List.Item>
                <List.Item>We flag anything that would make a visa harder.</List.Item>
                <List.Item>No pressure to sign anything on the call.</List.Item>
              </List>
              <Text size="sm" c="dimmed" mt="lg">{org.office} · {org.hours}</Text>
              <Text size="sm" c="dimmed" mt={4}>{org.email}</Text>
            </Paper>
          </Grid.Col>
        </Grid>
      </Box>
    </>
  )
}
