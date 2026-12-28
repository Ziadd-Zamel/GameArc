"use client";

import { Pencil, Store, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { useDeleteProduct, useToggleProduct } from "../../products/_hooks/use-product";
import EditionBadges from "./edition-badges";
import Money from "./money";

/** One of our Steam games: what each edition costs, sells for and earns, and whether customers see it */
export default function AddedGameRow({ game }: { game: AddedSteamGame }) {
  // Translation
  const t = useTranslations("SteamGames");
  const ar = useLocale() === "ar";
  const name = ar ? game.nameAr : game.nameEn;

  // Product hooks
  const { toggleProduct, isPending: isToggling } = useToggleProduct();
  const { deleteProduct, isPending: isDeleting } = useDeleteProduct();

  return (
    // Its layout follows the row's own width, not the window's: the side menu takes some of that
    <li className="@container rounded-2xl bg-surface-raised p-4">
      <div className="grid gap-4 @min-[52rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] @min-[52rem]:items-center @min-[52rem]:gap-6">
        {/* The game */}
        <Link href={`/steam-games/${game.id}`} className="flex min-w-0 items-center gap-3">
          {game.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- our API's upload
            <img
              src={game.imageUrl}
              alt=""
              className="size-16 shrink-0 rounded-xl object-cover ring-1 ring-border-default"
            />
          ) : null}
          <span className="min-w-0 space-y-1">
            <span className="block text-sm font-semibold text-strong">{name}</span>
            <bdi dir="ltr" className="block text-xs text-weaker">
              AppID {game.steamAppId}
            </bdi>
          </span>
        </Link>

        {/* Its editions */}
        <ul className="@container divide-y divide-border-default">
          {game.editions.map((e) => (
            <li
              key={e.id}
              className={cn(
                "grid gap-2 py-2.5 first:pt-0 last:pb-0 @min-[30rem]:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] @min-[30rem]:items-center",
                !e.isActive && "opacity-60",
              )}
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-strong">
                {ar ? e.nameAr : e.nameEn}
                <EditionBadges edition={e} />
              </div>
              <dl className="grid grid-cols-3 gap-2 text-xs">
                <Money label={t("price")} value={e.price} strong />
                <Money label={t("cost")} value={e.cost} />
                <Money label={t("profit")} value={e.profit} profit />
              </dl>
            </li>
          ))}
        </ul>

        {/* Shown or hidden, and what can be done with it */}
        <div className="flex items-center justify-between gap-4 border-t border-border-default pt-3 @min-[52rem]:border-0 @min-[52rem]:pt-0">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-weak @min-[52rem]:w-24">
            <Switch
              checked={game.isActive}
              disabled={isToggling}
              onCheckedChange={(value) => toggleProduct({ id: game.id, field: "isActive", value })}
            />
            {t(game.isActive ? "shown" : "hidden")}
          </label>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="md" className="rounded-lg" asChild>
              <Link href={`/steam-games/${game.id}`}>
                <Pencil className="size-4" />
                {t("edit")}
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon-md"
              className="rounded-lg"
              aria-label={t("preview")}
              title={t("preview")}
              asChild
            >
              <Link href={`/products/preview/${game.id}`}>
                <Store className="size-4" />
              </Link>
            </Button>
            <DeleteConfirmAlert
              title={t("delete_title")}
              description={t("delete_description", { name })}
              confirmLabel={t("delete")}
              cancelLabel={t("cancel")}
              isPending={isDeleting}
              onConfirm={() => deleteProduct(game.id)}
            >
              <Button
                variant="ghost"
                size="icon-md"
                className="rounded-lg text-error"
                aria-label={t("delete_title")}
                title={t("delete_title")}
              >
                <Trash2 className="size-4" />
              </Button>
            </DeleteConfirmAlert>
          </div>
        </div>
      </div>
    </li>
  );
}
