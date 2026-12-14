"use client";

import type { ReactNode } from "react";

/** Shared layout of the internal design-system preview pages (sections, desktop + phone frames, state grids). */

type Lx = (a: string, e: string) => string;

/* ------------------------------------------------ Review layout ------------------------------------------------ */

export function Section({
  n,
  title,
  lead,
  data,
  children,
}: {
  n: number;
  title: string;
  lead: string;
  data: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rv-sec" id={`c${n}`}>
      <header className="rv-sec__head">
        <span className="rv-sec__n">{n}</span>
        <div>
          <h2 className="rv-sec__title">{title}</h2>
          <p className="rv-sec__lead">{lead}</p>
          <p className="rv-sec__data">{data}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

/** Desktop and phone side by side; the phone frame is 375px wide, so the components lay out as on a phone. */
export function Devices({
  L,
  desktop,
  phone,
}: {
  L: Lx;
  desktop: ReactNode;
  phone: ReactNode;
}) {
  return (
    <div className="rv-devices">
      <figure className="rv-device" data-kind="desktop">
        <figcaption>
          {L("سطح المكتب (تفاعلي)", "Desktop (interactive)")}
        </figcaption>
        <div className="rv-device__body">{desktop}</div>
      </figure>
      <figure className="rv-device" data-kind="phone">
        <figcaption>
          {L("الهاتف 375px (تفاعلي)", "Phone 375px (interactive)")}
        </figcaption>
        <div className="rv-device__body">{phone}</div>
      </figure>
    </div>
  );
}

export function States({ L, children }: { L: Lx; children: ReactNode }) {
  return (
    <div className="rv-states">
      <h3 className="rv-states__title">{L("الحالات", "States")}</h3>
      <div className="rv-states__grid">{children}</div>
    </div>
  );
}

export function State({
  name,
  sim,
  wide,
  children,
}: {
  name: string;
  sim?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="rv-state" data-wide={wide || undefined}>
      <span className="rv-state__head">
        <span className="rv-state__name">{name}</span>
        {sim ? <span className="rv-state__sim">{sim}</span> : null}
      </span>
      {children}
    </div>
  );
}
