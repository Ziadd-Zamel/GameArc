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
}: {
  illustration: "connection" | "products" | "filters" | "search" | "search";
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Empty className="py-12">
      <EmptyMedia>
        <Illustration name={illustration} size={112} />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle as="h2">{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}
