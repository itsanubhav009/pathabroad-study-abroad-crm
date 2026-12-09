"use client"

import Link from "next/link"
import { Box, Button, Group, Text, Title } from "@mantine/core"

export default function NotFound() {
  return (
    <Box className="pa-container" py={{ base: 80, md: 140 }} ta="center">
      <Text className="pa-eyebrow">404</Text>
      <Title order={1} mt="sm">That page has moved on.</Title>
      <Text mt="md" fz="lg" c="var(--pa-ink-soft)">Try the eligibility quiz or compare the destinations.</Text>
      <Group mt="xl" justify="center" gap="sm">
        <Button component={Link} href="/quiz" size="lg" radius="xl">Take the quiz</Button>
        <Button component={Link} href="/destinations" size="lg" radius="xl" variant="default">Destinations</Button>
      </Group>
    </Box>
  )
}
