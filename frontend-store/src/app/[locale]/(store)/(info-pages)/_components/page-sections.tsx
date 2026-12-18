import { cn } from "cn";

import type { PageSection } from "@/lib/utils/page-html";

/** "On this page": the page's headings as jump links, on a thin line that turns lime on hover. */
export default function PageSections({
  sections,
  className,
}: {
  sections: PageSection[];
  className?: string;
}) {
  return (
    <ol className={cn("flex flex-col gap-0.5 border-s-2 border-line-subtle", className)}>
      {sections.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className="-ms-0.5 block border-s-2 border-transparent py-1.5 ps-3 text-[13px] leading-5 text-fg-body no-underline outline-none transition-colors hover:border-lime hover:text-fg-strong focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {s.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
