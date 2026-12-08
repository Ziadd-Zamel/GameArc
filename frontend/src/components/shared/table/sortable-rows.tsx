"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";

type SortableItem = { id: string; sortOrder: number };

/**
 * Keeps a page of rows in the order the user drags them to. The new order reuses the page's own
 * sortOrder values, so moving rows on page 2 never touches rows on other pages.
 * Calls onSort with only the rows whose sortOrder changed.
 */
export function useSortableRows<T extends SortableItem>(
  rows: T[],
  onSort: (changes: { id: string; sortOrder: number }[]) => void,
) {
  const [items, setItems] = useState(rows);

  // The server's order wins whenever the page data changes (after a save, a filter, a failed save)
  const [source, setSource] = useState(rows);
  if (source !== rows) {
    setSource(rows);
    setItems(rows);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((i) => i.id === active.id);
    const to = items.findIndex((i) => i.id === over.id);
    if (from < 0 || to < 0) return;

    const slots = items.map((i) => i.sortOrder).sort((a, b) => a - b);
    // Equal values (rows that were never sorted) would keep their tie: number them from the first slot
    const unique = new Set(slots).size === slots.length;
    const moved = arrayMove(items, from, to).map((item, index) => ({
      ...item,
      sortOrder: unique ? slots[index] : slots[0] + index,
    }));

    const before = new Map(items.map((i) => [i.id, i.sortOrder]));
    setItems(moved);
    const changes = moved
      .filter((i) => before.get(i.id) !== i.sortOrder)
      .map(({ id, sortOrder }) => ({ id, sortOrder }));
    if (changes.length) onSort(changes);
  }

  return { items, handleDragEnd };
}

/** The drag-and-drop area around a table. It adds no DOM of its own. */
export function SortableRowsContext({
  ids,
  onDragEnd,
  children,
}: {
  ids: string[];
  onDragEnd: (event: DragEndEvent) => void;
  children: React.ReactNode;
}) {
  const sensors = useSensors(
    // A small move is needed before a drag starts, so clicking a row still opens it
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  // dnd-kit numbers its ids with a counter that differs between server and browser: useId matches on both
  const id = useId();

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

type SortableRowProps = ComponentProps<typeof TableRow> & {
  id: string;
  /** Sorting is off while the list is filtered (the order would only cover some rows) */
  disabled?: boolean;
  handleLabel: string;
};

/** A table row that can be dragged by the grip in its first cell. */
export function SortableRow({
  id,
  disabled,
  handleLabel,
  className,
  style,
  children,
  ...props
}: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    disabled,
  });

  return (
    <TableRow
      ref={setNodeRef}
      style={{
        ...style,
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      className={cn(
        isDragging && "relative z-10 bg-surface-neutral shadow-lg",
        className,
      )}
      {...props}
    >
      <TableCell className="w-10" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          ref={setActivatorNodeRef}
          aria-label={handleLabel}
          disabled={disabled}
          className="flex size-8 cursor-grab items-center justify-center rounded-md text-weaker hover:bg-surface-neutral active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-30"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
      </TableCell>
      {children}
    </TableRow>
  );
}
