import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from "@/i18n/navigation";

export type FooterLinkItem = { href: string; label: string };
export type FooterLinkGroup = { title: string; links: FooterLinkItem[] };

/*
 * The link groups (Shop, Help, Policies).
 *  - Phones: each group folds (the kit Accordion, inverse variant for the navy footer), which keeps the footer
 *    short instead of a long wall of links.
 *  - From md: the groups stand side by side as open columns.
 * Groups with no links are left out.
 */
const LINK =
  "rounded-[6px] text-[14px] text-white/80 no-underline outline-none transition-colors hover:text-lime focus-visible:ring-2 focus-visible:ring-lime";

export default function FooterLinks({ label, groups }: { label: string; groups: FooterLinkGroup[] }) {
  const shown = groups.filter((g) => g.links.length);
  return (
    <nav aria-label={label} className="min-w-0">
      {/* Phones */}
      <Accordion type="multiple" variant="inverse" className="border-y border-white/10 md:hidden">
        {shown.map((g) => (
          <AccordionItem key={g.title} value={g.title}>
            <AccordionTrigger level={2}>{g.title}</AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col gap-3.5">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={LINK}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* From md */}
      <div className="hidden gap-8 md:grid md:grid-cols-3">
        {shown.map((g) => (
          <div key={g.title} className="flex flex-col gap-4">
            <p className="text-[13px] font-bold tracking-wide text-lime">{g.title}</p>
            <ul className="flex flex-col gap-3">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={LINK}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
