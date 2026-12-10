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
import { GripVertical, ImageOff, Plus, Search } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import { packageImage } from "./offer-utils";

type PackageListProps = {
  packages: ProductPackage[];
  zones: PackageZone[];
  groups: PackageGroup[];
  productImageUrl: string | null;
  /** The region: its picture is the fallback of its packages */
  link: Pick<ProductRegionItem, "imageUrl">;
  /** The open package; "new" while adding one */
  selected: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  /** The whole list, top first, after a drag */
  onSort: (ids: string[]) => void;
  disabled?: boolean;
};

/** The region's packages down the side: pick one to open its form, drag to set the store order */
export default function PackageList({
  packages,
  zones,
  groups,
  productImageUrl,
  link,
  selected,
  onSelect,
  onAdd,
  onSort,
  disabled,
}: PackageListProps) {
  const t = useTranslations("Packages");
  const locale = useLocale();
  const format = useFormatter();
  const [search, setSearch] = useState("");

  // The drag order shows at once; the saved order wins when the packages change
  const [order, setOrder] = useState(packages);
  const [source, setSource] = useState(packages);
  if (source !== packages) {
    setSource(packages);
    setOrder(packages);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const dndId = useId();

  const name = (item: { nameEn: string; nameAr: string }) =>
    locale === "ar" ? item.nameAr : item.nameEn;
  const term = search.trim().toLowerCase();
  const shown = term
    ? order.filter((p) =>
        `${p.nameEn} ${p.nameAr}`.toLowerCase().includes(term),
      )
    : order;

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = order.findIndex((p) => p.id === active.id);
    const to = order.findIndex((p) => p.id === over.id);
    if (from < 0 || to < 0) return;
    const moved = arrayMove(order, from, to);
    setOrder(moved);
    onSort(moved.map((p) => p.id));
  }

  return (
    <aside className="flex flex-col gap-3 rounded-xl border border-border-default bg-surface-raised p-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]">
      <div className="flex items-center justify-between gap-2 px-1">
        <h3 className="text-sm font-bold text-strong">
          {t("packages_title")}
          <span className="ms-1.5 text-xs font-normal text-weaker">
            {format.number(packages.length)}
          </span>
        </h3>
        {!disabled && (
          <Button
            type="button"
            size="sm"
            className="h-8 rounded-lg"
            onClick={onAdd}
          >
            <Plus className="size-4" />
            {t("add_package")}
          </Button>
        )}
      </div>

      {packages.length > 6 && (
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("search_packages")}
          inputSize="dashboard"
          radius="sm"
          startIcon={<Search className="size-4 text-weaker" />}
        />
      )}

      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-1 py-1">
        {selected === "new" && (
          <div className="flex items-center gap-3 rounded-lg bg-brand-secondary-weakest p-2 ring-1 ring-brand-secondary-strong dark:bg-brand-primary-weakest dark:ring-brand-primary-weak">
            <span className="flex size-10 items-center justify-center rounded-lg bg-surface-neutral">
              <Plus className="size-4 text-weaker" />
            </span>
            <span className="text-sm font-semibold text-strong">
              {t("new_package")}
            </span>
          </div>
        )}
        {packages.length === 0 && selected !== "new" ? (
          <p className="px-2 py-8 text-center text-sm text-weaker">
            {t("no_packages")}
          </p>
        ) : (
          <DndContext
            id={dndId}
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={shown.map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              {shown.map((pack) => {
                const zonePrice = pack.prices[0];
                const zone = zones.find((z) => z.id === zonePrice?.zoneId);
                const group = groups.find((g) => g.id === pack.groupId);
                const image = packageImage(
                  pack,
                  groups,
                  link,
                  productImageUrl,
                );
                const problem = !pack.prices.length
                  ? t("no_price")
                  : !pack.bestOfferId
                    ? t("out_of_stock")
                    : pack.prices.some(
                          (p) => p.profit !== null && p.profit < 0,
                        )
                      ? t("sold_at_loss")
                      : null;
                return (
                  <PackageItem
                    key={pack.id}
                    id={pack.id}
                    active={pack.id === selected}
                    // Sorting a filtered list would only move some rows
                    sortable={!disabled && !term}
                    dragLabel={t("drag_to_sort")}
                    onClick={() => onSelect(pack.id)}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-neutral">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : (
                        <ImageOff className="size-4 text-weakest" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        dir="auto"
                        className={cn(
                          "block truncate text-sm font-semibold",
                          pack.isActive ? "text-strong" : "text-weaker",
                        )}
                      >
                        {name(pack)}
                      </span>
                      <span className="flex flex-wrap items-center gap-x-2 text-xs text-weaker">
                        {zonePrice && zone && (
                          <span dir="ltr" className="tabular-nums text-weak">
                            {format.number(Number(zonePrice.price), {
                              style: "currency",
                              currency: zone.currencyCode,
                            })}
                          </span>
                        )}
                        {group && <span>{name(group)}</span>}
                        {!pack.isActive && <span>{t("inactive")}</span>}
                      </span>
                      {problem && (
                        <span className="block text-xs font-medium text-error">
                          {problem}
                        </span>
                      )}
                    </span>
                  </PackageItem>
                );
              })}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </aside>
  );
}

function PackageItem({
  id,
  active,
  sortable,
  dragLabel,
  onClick,
  children,
}: {
  id: string;
  active: boolean;
  sortable: boolean;
  dragLabel: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !sortable });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex items-center gap-1 rounded-lg transition-colors",
        active
          ? "bg-brand-secondary-weakest ring-1 ring-brand-secondary-strong dark:bg-brand-primary-weakest dark:ring-brand-primary-weak"
          : "hover:bg-surface-neutral",
        isDragging && "relative z-10 bg-surface-raised shadow-lg",
      )}
    >
      {sortable && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={dragLabel}
          className="ms-1 cursor-grab rounded p-1 text-weakest hover:text-strong active:cursor-grabbing"
        >
          <GripVertical className="size-4" />
        </button>
      )}
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "true" : undefined}
        className="flex min-w-0 flex-1 items-center gap-3 p-2 text-start"
      >
        {children}
      </button>
    </div>
  );
}
