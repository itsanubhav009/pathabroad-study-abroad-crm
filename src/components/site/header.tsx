"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Burger, Button, Drawer, Group, Stack, Text } from "@mantine/core"
import { nav, org } from "@/lib/site"
import { Wordmark } from "./logo"

export function SiteHeader() {
  const pathname = usePathname()
  const [openFor, setOpenFor] = useState<string | null>(null)
  // Keyed to the path so navigating closes the drawer without resetting state in an effect.
  const open = openFor === pathname
  const isCrm = pathname.startsWith("/crm")

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 200, background: "rgba(255,255,255,.92)", backdropFilter: "blur(8px)", borderBottom: "1px solid var(--pa-line)" }}>
      <Group className="pa-container" h={72} justify="space-between" wrap="nowrap">
        <Link href="/" aria-label="PathAbroad home" style={{ textDecoration: "none" }}><Wordmark /></Link>
        <Group gap={4} visibleFrom="md" component="nav" aria-label="Main">
          {nav.map((n) => (
            <Button key={n.href} component={Link} href={n.href} variant="subtle" color="gray" size="md" radius="xl"
              aria-current={pathname.startsWith(n.href) ? "page" : undefined}
              styles={{ root: { color: pathname.startsWith(n.href) ? "var(--pa-royal)" : "var(--pa-ink-soft)", fontWeight: 500 } }}>
              {n.label}
            </Button>
          ))}
        </Group>
        <Group gap="sm" visibleFrom="md">
          <Button component={Link} href="/crm" variant={isCrm ? "filled" : "light"} color="royal" radius="xl">Counsellor CRM</Button>
          <Button component={Link} href="/quiz" color="sunny" radius="xl" fw={600} c="var(--pa-ink)">Check eligibility</Button>
        </Group>
        <Burger opened={open} onClick={() => setOpenFor(open ? null : pathname)} hiddenFrom="md" aria-label="Open menu" size="sm" w={44} h={44} />
      </Group>

      <Drawer opened={open} onClose={() => setOpenFor(null)} position="right" size="80%" title="Menu" hiddenFrom="md">
        <Stack gap="xs">
          {[{ href: "/", label: "Home" }, ...nav, { href: "/crm", label: "Counsellor CRM" }].map((n) => (
            <Button key={n.href} component={Link} href={n.href} variant="subtle" color="gray" size="lg" justify="flex-start" radius="md" onClick={() => setOpenFor(null)}>
              {n.label}
            </Button>
          ))}
          <Button component={Link} href="/quiz" color="sunny" size="lg" radius="xl" fw={600} c="var(--pa-ink)" mt="md" onClick={() => setOpenFor(null)}>Check eligibility</Button>
          <Text size="sm" c="dimmed" mt="lg">{org.hours}</Text>
        </Stack>
      </Drawer>
    </header>
  )
}
