import * as React from "react";

/*
 * Types the names out letter by letter, one after the other, as a search box's placeholder. It starts once the page
 * has loaded, and shows `rest` (the box's plain question) until then, while `paused`, and always for people who ask for
 * less motion. It waits while the box is off screen or the tab is hidden.
 * The words go straight into the box: ten letters a second through React would draw the whole search again each time.
 */
const LETTER = 90;
const STAY = 1800;
const START = 6000;

export function useTypedNames(
  input: React.RefObject<HTMLInputElement | null>,
  names: string[],
  rest: string,
  paused: boolean,
) {
  const all = names.join("\n");
  const started = React.useRef(false);

  React.useEffect(() => {
    const box = input.current;
    if (!box || paused || !all || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const list = all.split("\n");
    let name = 0;
    let letters = 0;
    let onScreen = true;
    const observer = new IntersectionObserver(([entry]) => (onScreen = entry?.isIntersecting ?? true));
    observer.observe(box);
    let timer = setTimeout(
      function next() {
        started.current = true;
        if (document.hidden || !onScreen) {
          timer = setTimeout(next, STAY);
          return;
        }
        const word = list[name % list.length]!;
        letters += 1;
        box.placeholder = word.slice(0, letters);
        const done = letters >= word.length;
        if (done) {
          name += 1;
          letters = 0;
        }
        timer = setTimeout(next, done ? STAY : LETTER);
      },
      started.current ? STAY : START,
    );
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      box.placeholder = rest;
    };
  }, [input, all, rest, paused]);
}
