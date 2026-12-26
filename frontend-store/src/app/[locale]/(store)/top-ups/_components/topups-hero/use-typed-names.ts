import * as React from "react";

/*
 * The names typed out letter by letter, one after the other, for a search box's placeholder. Null until it starts,
 * while `paused`, and always for people who ask for less motion: the box then shows its plain question.
 */
const LETTER = 90;
const STAY = 1800;

export function useTypedNames(names: string[], paused: boolean) {
  const [typed, setTyped] = React.useState<string | null>(null);
  const all = names.join("\n");

  React.useEffect(() => {
    if (paused || !all || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const list = all.split("\n");
    let name = 0;
    let letters = 0;
    let timer = setTimeout(function next() {
      const word = list[name % list.length]!;
      letters += 1;
      setTyped(word.slice(0, letters));
      const done = letters >= word.length;
      if (done) {
        name += 1;
        letters = 0;
      }
      timer = setTimeout(next, done ? STAY : LETTER);
    }, STAY);
    return () => {
      clearTimeout(timer);
      setTyped(null);
    };
  }, [all, paused]);

  return typed;
}
