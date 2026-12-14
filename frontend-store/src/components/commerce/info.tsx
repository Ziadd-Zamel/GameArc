"use client";

import { AlertTriangle, Info } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/**
 * Store information and trust. Every statement must be true of GameArc today (what the backend actually does):
 * no delivery times, guarantees, ratings, customer counts, refund windows or certifications.
 */

export type Benefit = { id: string; icon: ReactNode; title: string; text?: string };

/** Icon-led benefit: a lime-tinted icon tile, a title and one sentence. */
export function BenefitItem({ benefit, layout = "stack" }: { benefit: Benefit; layout?: "stack" | "row" }) {
  return (
    <div className="cm-benefit" data-layout={layout}>
      <span className="cm-benefit__icon" aria-hidden="true">
        {benefit.icon}
      </span>
      <span className="cm-benefit__text">
        <strong>{benefit.title}</strong>
        {benefit.text ? <span>{benefit.text}</span> : null}
      </span>
    </div>
  );
}

/** Collection: a 1/2/4-column band with no boxes; or a compact single row that scrolls on phones. */
export function BenefitCollection({ benefits, compact, label }: { benefits: Benefit[]; compact?: boolean; label: string }) {
  return (
    <ul className="cm-benefits" data-compact={compact || undefined} aria-label={label}>
      {benefits.map((b) => (
        <li key={b.id}>
          <BenefitItem benefit={b} layout={compact ? "row" : "stack"} />
        </li>
      ))}
    </ul>
  );
}

/** A titled information block (delivery, payment, support), with optional links. */
export function InfoBlock({ icon, title, children, links }: { icon: ReactNode; title: string; children: ReactNode; links?: { href: string; label: string; external?: boolean }[] }) {
  return (
    <section className="cm-infoblock" aria-label={title}>
      <span className="cm-infoblock__icon" aria-hidden="true">
        {icon}
      </span>
      <div className="cm-infoblock__body">
        <h3 className="cm-infoblock__title">{title}</h3>
        <div className="cm-infoblock__text">{children}</div>
        {links?.length ? (
          <ul className="cm-infoblock__links">
            {links.map((l) => (
              <li key={l.href}>
                {l.external ? (
                  <a href={l.href} className="cm-textlink" target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className="cm-textlink">
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

/**
 * Important purchase notice (the product's own note, e.g. "check your Player ID"). Warning tone for
 * irreversible mistakes, info for everything else. Shown above the packages, not hidden in an accordion.
 */
export function PurchaseNotice({ tone = "warning", title, children }: { tone?: "warning" | "info"; title?: string; children: ReactNode }) {
  const Icon = tone === "warning" ? AlertTriangle : Info;
  return (
    <div className="cm-notice" data-tone={tone}>
      <Icon aria-hidden="true" />
      <div>
        {title ? <strong>{title}</strong> : null}
        <p>{children}</p>
      </div>
    </div>
  );
}
