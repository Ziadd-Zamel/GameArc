"use client"

import * as React from "react"

/*
 * Wraps a form's message (an error or the "account exists" box) and brings it into view when it appears or changes,
 * so on a phone, where the form is scrolled down to its button, the answer is never out of sight. Smooth unless the
 * customer asked for reduced motion.
 */
export default function FormMessage({ show, children }: { show: boolean; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (!show || !ref.current) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ref.current.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" })
  }, [show, children])
  return show ? <div ref={ref}>{children}</div> : null
}
