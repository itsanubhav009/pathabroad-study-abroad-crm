"use client"

import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, useSensor, useSensors, closestCorners, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core"
import { useDroppable, useDraggable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"
import { Badge, Box, Card, Group, ScrollArea, Stack, Text } from "@mantine/core"
import { useState } from "react"
import { STAGES, stageColor, stageLabel, type Lead, type Stage } from "@/lib/crm"

function LeadCard({ lead, dragging = false }: { lead: Lead; dragging?: boolean }) {
  const overdue = lead.tasks.filter((t) => !t.done).length
  return (
    <Card withBorder radius="md" padding="sm" shadow={dragging ? "lg" : undefined} style={{ cursor: "grab", background: "#fff" }}>
      <Group justify="space-between" wrap="nowrap" gap={6}>
        <Text fw={600} fz="sm" lineClamp={1}>{lead.name}</Text>
        <Text fz={11} c="dimmed" className="pa-num">{lead.id}</Text>
      </Group>
      <Text fz="xs" c="dimmed" mt={2} lineClamp={1}>{lead.city} · {lead.counsellor}</Text>
      <Group gap={4} mt="xs">
        {lead.destinations.slice(0, 3).map((d) => <Badge key={d} size="xs" variant="light" color="gray">{d.toUpperCase()}</Badge>)}
        {overdue > 0 && <Badge size="xs" variant="light" color="sunny" c="var(--pa-ink)">{overdue} task{overdue > 1 ? "s" : ""}</Badge>}
      </Group>
    </Card>
  )
}

function DraggableLead({ lead, onOpen }: { lead: Lead; onOpen: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: lead.id })
  return (
    <Box ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.4 : 1, touchAction: "none" }}
      {...listeners} {...attributes} onDoubleClick={() => onOpen(lead.id)} data-testid="kanban-card" data-lead={lead.id} data-stage={lead.stage}>
      <LeadCard lead={lead} />
    </Box>
  )
}

function Column({ stage, leads, onOpen }: { stage: Stage; leads: Lead[]; onOpen: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage })
  return (
    <Box style={{ minWidth: 248, flex: "1 0 248px" }} data-testid="kanban-column" data-stage={stage}>
      <Group justify="space-between" mb="xs" px={4}>
        <Group gap={6}>
          <Badge color={stageColor[stage]} variant="light" radius="sm">{stageLabel[stage]}</Badge>
          <Text fz="xs" c="dimmed" className="pa-num">{leads.length}</Text>
        </Group>
      </Group>
      <Box ref={setNodeRef} p={6} style={{ background: isOver ? "#E7ECFF" : "var(--pa-wash)", borderRadius: 12, minHeight: 320, transition: "background 120ms" }}>
        <Stack gap={8}>
          {leads.map((l) => <DraggableLead key={l.id} lead={l} onOpen={onOpen} />)}
          {leads.length === 0 && <Text fz="xs" c="dimmed" ta="center" py="lg">Nothing here</Text>}
        </Stack>
      </Box>
    </Box>
  )
}

export function Kanban({ leads, onMove, onOpen }: { leads: Lead[]; onMove: (id: string, stage: Stage) => void; onOpen: (id: string) => void }) {
  const [active, setActive] = useState<Lead | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor))

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners}
      onDragStart={(e: DragStartEvent) => setActive(leads.find((l) => l.id === e.active.id) ?? null)}
      onDragEnd={(e: DragEndEvent) => {
        setActive(null)
        const stage = e.over?.id as Stage | undefined
        const lead = leads.find((l) => l.id === e.active.id)
        if (stage && lead && STAGES.includes(stage) && lead.stage !== stage) onMove(lead.id, stage)
      }}
      onDragCancel={() => setActive(null)}>
      <ScrollArea type="auto" offsetScrollbars>
        <Group align="flex-start" gap="md" wrap="nowrap" pb="sm" data-testid="kanban">
          {STAGES.map((s) => <Column key={s} stage={s} leads={leads.filter((l) => l.stage === s)} onOpen={onOpen} />)}
        </Group>
      </ScrollArea>
      <DragOverlay>{active ? <LeadCard lead={active} dragging /> : null}</DragOverlay>
    </DndContext>
  )
}
