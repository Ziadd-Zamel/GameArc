"use client";

import * as React from "react";

/** A section that tells its children where the mouse is, from its middle: --mx and --my, -1 to 1 */
export default function MouseDepth({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={className}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget;
        const box = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((e.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--my", (((e.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--mx");
        e.currentTarget.style.removeProperty("--my");
      }}
    >
      {children}
    </section>
  );
}
