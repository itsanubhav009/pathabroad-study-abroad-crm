import { Badge, Group, Paper, Text } from "@mantine/core"

/** Google reviews in its honest not-connected state: no quotes or stars until a real profile is linked. */
export function ReviewsWidget() {
  return (
    <Paper withBorder radius="lg" p="xl" style={{ borderStyle: "dashed", borderColor: "var(--pa-line)" }} data-testid="reviews-widget">
      <Group justify="space-between" wrap="wrap" gap="sm">
        <Text fw={600} fz="lg">Google reviews</Text>
        <Badge variant="light" color="gray" size="lg">Not connected</Badge>
      </Group>
      <Text mt="sm" c="dimmed" maw={640}>Reviews appear here once the consultancy connects its Google Business Profile, each one linking to the original. We don&rsquo;t show quotes, ratings or success rates we can&rsquo;t evidence.</Text>
    </Paper>
  )
}
