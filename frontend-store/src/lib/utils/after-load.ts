/*
 * Runs something a moment after the page has loaded: for parts nobody needs at once (a panel that opens on a tap, the
 * toasts), so their code does not compete with what the first screen shows. Returns the way to call it off.
 */
export function afterLoad(run: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = () => {
    timer = setTimeout(run, 1500);
  };
  if (document.readyState === "complete") wait();
  else addEventListener("load", wait, { once: true });
  return () => {
    removeEventListener("load", wait);
    clearTimeout(timer);
  };
}
