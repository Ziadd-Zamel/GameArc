"use client";

import * as React from "react";

const TURN = 5000;

/*
 * Goes through `count` pictures behind a section, one every 5 seconds. It waits while `root` is off screen or the tab
 * is hidden, and never turns under reduced motion. `near` says which are worth having on the page: the one shown, the
 * one leaving, and, once the section has been on screen, the next (so it is loaded in time).
 */
export function useTurn<T extends HTMLElement>(count: number) {
  const root = React.useRef<T>(null);
  const [turn, setTurn] = React.useState(0);
  const [seen, setSeen] = React.useState(false);

  React.useEffect(() => {
    if (seen || !root.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setSeen(true));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [seen]);

  React.useEffect(() => {
    if (count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const box = root.current?.getBoundingClientRect();
      if (!document.hidden && box && box.bottom > 0 && box.top < innerHeight) setTurn((n) => n + 1);
    }, TURN);
    return () => clearInterval(id);
  }, [count]);

  const near = (i: number) =>
    (seen ? [turn - 1, turn, turn + 1] : [turn]).some((n) => n >= 0 && n % count === i);
  return { root, shown: count ? turn % count : 0, near };
}
