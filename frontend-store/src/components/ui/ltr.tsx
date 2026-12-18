import * as React from "react";

/*
 * Ltr: keeps Latin text, IDs, codes, emails, phone numbers and prices left-to-right inside Arabic text,
 * isolated so punctuation around it stays in place.
 */
function Ltr({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <bdi dir="ltr" className={className}>
      {children}
    </bdi>
  );
}

export { Ltr };
