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
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { type ReactNode, useId } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/**
 * A list of form items (FAQ, steps…) the admin can drag into order.
 * ids are useFieldArray's field ids; onMove gets the indexes to pass to its move().
 */
export function SortableList({
  ids,
  onMove,
  children,
}: {
  ids: string[];
  onMove: (from: number, to: number) => void;
  children: ReactNode;
}) {
  const sensors = useSensors(
    // A small move is needed first, so typing and clicking in the item still work
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  // dnd-kit's own ids differ between server and browser: useId matches on both
  const id = useId();

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from >= 0 && to >= 0) onMove(from, to);
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol className="space-y-3">{children}</ol>
      </SortableContext>
    </DndContext>
  );
}

/** One item: a grip to drag it, its number, its fields and a remove button */
export function SortableItem({
  id,
  number,
  disabled,
  dragLabel,
  removeLabel,
  onRemove,
  children,
}: {
  id: string;
  number: number;
  disabled?: boolean;
  dragLabel: string;
  removeLabel: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex gap-2 rounded-xl border border-border-default bg-surface-raised p-3",
        isDragging && "relative z-10 shadow-lg",
      )}
    >
      <div className="flex shrink-0 flex-col items-center gap-1 pt-1">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label={dragLabel}
          className="cursor-grab rounded p-1 text-weaker hover:bg-surface-neutral hover:text-strong disabled:cursor-not-allowed disabled:opacity-40"
        >
          <GripVertical className="size-4" />
        </button>
        <span className="flex size-6 items-center justify-center rounded-full bg-surface-neutral text-xs font-semibold tabular-nums text-weak">
          {number}
        </span>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 shrink-0 text-weaker hover:text-error"
        onClick={onRemove}
        disabled={disabled}
        aria-label={removeLabel}
      >
        <Trash2 className="size-4" />
      </Button>
    </li>
  );
}
