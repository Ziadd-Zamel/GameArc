import type * as React from "react";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Illustration } from "@/components/ui/illustration";

/*
 * The empty and error states of the catalogue pages (categories, a category, the store): the kit's Empty with one of its illustrations, a title, a line
 * of help, and an optional action (a link back to all products, say).
 */
export default function CatalogueState({
  illustration,
  title,
  description,
  action,
  titleAs = "h2",
}: {
  illustration: "connection" | "products" | "filters" | "search";
  title: string;
  description: string;
  action?: React.ReactNode;
  /** h1 when this is all the page has */
  titleAs?: "h1" | "h2";
}) {
  return (
    <Empty className="py-12">
      <EmptyMedia>
        <Illustration name={illustration} size={112} />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle
          as={titleAs}
          className={titleAs === "h1" ? "font-heading text-[24px] lg:text-[32px]" : undefined}
        >
          {title}
        </EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}
