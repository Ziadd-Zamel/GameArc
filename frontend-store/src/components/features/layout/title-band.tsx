import * as React from "react";
import { getTranslations } from "next-intl/server";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/i18n/navigation";

/*
 * The light title band at the top of the category pages (the same band as the store text pages): breadcrumbs from
 * home, the page title, an optional picture at the start (a category's artwork), `meta` (a short line beside the
 * title, such as the product count) and `children` (the description). Phones: picture, title and meta in one row and
 * the description below at full width; from sm the description sits under the title beside a larger picture.
 */
export default async function TitleBand({
  crumbs,
  title,
  children,
  media,
  meta,
}: {
  /** The links before this page (home is added first); this page is the last, unlinked crumb. */
  crumbs: { label: string; href: string }[];
  title: string;
  children?: React.ReactNode;
  media?: React.ReactNode;
  meta?: React.ReactNode;
}) {
  // Translation
  const t = await getTranslations("Store.page");
  const tf = await getTranslations("Store.footer");

  return (
    <div className="w-full border-b border-line-subtle bg-surface dark:bg-raised">
      <div className="container-page flex flex-col gap-3 py-5 lg:py-7">
        <Breadcrumb aria-label={t("breadcrumb")}>
          <BreadcrumbList>
            {[{ label: tf("home"), href: "/" }, ...crumbs].map((crumb, i) => (
              <React.Fragment key={crumb.href}>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={crumb.href}>{crumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className={i === crumbs.length ? "max-sm:hidden" : undefined} />
              </React.Fragment>
            ))}
            {/* Phones leave out the page's own name: it is the title right under */}
            <BreadcrumbItem className="max-sm:hidden">
              <BreadcrumbPage>{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 sm:gap-x-6">
          {media ? <div className="sm:row-span-2 sm:self-start">{media}</div> : null}
          <div
            className={media ? "flex min-w-0 flex-col gap-1.5" : "col-span-2 flex min-w-0 flex-col gap-1.5"}
          >
            <h1 className="text-[24px] leading-tight font-bold text-fg-strong lg:text-[32px]">{title}</h1>
            {meta}
          </div>
          {children ? (
            <div className={media ? "col-span-2 sm:col-span-1 sm:col-start-2" : "col-span-2"}>{children}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
