// Tiny event bus: the Loader fires the intro once; the hero's typewriter and stat counters wait for it.
let done = false;
const listeners = new Set<() => void>();

export function onIntro(cb: () => void): () => void {
  if (done) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function fireIntro() {
  if (done) return;
  done = true;
  document.querySelector(".hero")?.classList.add("in");
  listeners.forEach((cb) => cb());
  listeners.clear();
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
