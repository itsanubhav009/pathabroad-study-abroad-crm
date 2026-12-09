"use client"

import Link from "next/link"
import { Anchor, Box, Grid, Group, Stack, Text, Title } from "@mantine/core"
import { countries } from "@/lib/catalogue"
import { nav, org } from "@/lib/site"
import { Wordmark } from "./logo"

export function SiteFooter() {
  return (
    <Box component="footer" mt={80} style={{ background: "var(--pa-ink)", color: "#fff" }}>
      <Grid className="pa-container" py={56} gap={40}>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Wordmark light />
          <Text mt="md" c="gray.4" maw={340}>Independent study-abroad counselling from {org.office}. We show you the reasoning behind every recommendation.</Text>
          <Text mt="sm" size="sm" c="gray.5">{org.hours}</Text>
        </Grid.Col>
        <Grid.Col span={{ base: 6, md: 2 }}>
          <Title order={2} fz={12} tt="uppercase" c="sunny.4" style={{ letterSpacing: "0.16em" }}>Students</Title>
          <Stack gap={2} mt="sm">
            {[...nav, { href: "/crm", label: "Counsellor CRM" }].map((n) => (
              <Anchor key={n.href} component={Link} href={n.href} c="gray.3" mih={40} style={{ display: "flex", alignItems: "center" }}>{n.label}</Anchor>
            ))}
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 6, md: 2 }}>
          <Title order={2} fz={12} tt="uppercase" c="sunny.4" style={{ letterSpacing: "0.16em" }}>Destinations</Title>
          <Stack gap={2} mt="sm">
            {countries.map((c) => (
              <Anchor key={c.code} component={Link} href={`/destinations#${c.code}`} c="gray.3" mih={40} style={{ display: "flex", alignItems: "center" }}>{c.name}</Anchor>
            ))}
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Title order={2} fz={12} tt="uppercase" c="sunny.4" style={{ letterSpacing: "0.16em" }}>Contact</Title>
          <Stack gap={2} mt="sm">
            <Anchor href={`mailto:${org.email}`} c="gray.3" mih={40} style={{ display: "flex", alignItems: "center" }}>{org.email}</Anchor>
            <Text c="gray.3" mih={40} className="pa-num" style={{ display: "flex", alignItems: "center" }}>{org.phoneDisplay}</Text>
            <Text c="gray.4" mih={40} style={{ display: "flex", alignItems: "center" }}>{org.office}</Text>
          </Stack>
        </Grid.Col>
      </Grid>
      <Box style={{ borderTop: "1px solid rgba(255,255,255,.14)" }}>
        <Group className="pa-container" py="lg" justify="space-between" gap="xs">
          <Text size="sm" c="gray.5">PathAbroad is a Boolean Works product · <Anchor href="https://booleanworks.com" c="gray.3" underline="always">booleanworks.com</Anchor></Text>
          <Text size="sm" c="gray.5">Business details shown are sample content.</Text>
        </Group>
      </Box>
    </Box>
  )
}
