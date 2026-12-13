import { REDUCE_QUERY, type SlopeMode } from "./mode";

/**
 * Arrival moments, in two beats, each happening once per stop:
 * - enter:  the skier reaches the stop; its caption lands like a stamp (`data-entered`).
 * - arrive: the skier reaches the flag; the flag flutters and, at the lodge, the windows light (`data-arrived`).
 * CSS does the animation (see slope.css). Both return true the first time, so callers can add an effect.
 */
function mark(id: string, attr: string): boolean {
  const el = document.getElementById(id);
  if (!el || el.hasAttribute(attr)) return false;
  el.setAttribute(attr, "");
  return true;
}
export const enter = (id: string) => mark(id, "data-entered");
export const arrive = (id: string) => {
  enter(id);
  return mark(id, "data-arrived");
};

const SECTIONS = "#summit, section[data-panel-side]";

/**
 * - full:  the summit arrives on load; the riding skier arrives at each flag (SkierRide).
 * - lite:  no rider on phones, so a stop arrives when its section reaches mid-screen.
 * - still: everything shows its arrived (end) state at once, with no animation.
 * While arrivals are active, captions wait unstamped (html[data-arrivals]).
 */
export function setupArrivals(mode: SlopeMode): () => void {
  const root = document.documentElement;
  const sections = Array.from(document.querySelectorAll<HTMLElement>(SECTIONS));

  if (mode === "still") {
    // "still" is also the pre-hydration default; only settle everything for real reduced motion.
    if (window.matchMedia(REDUCE_QUERY).matches) sections.forEach((s) => arrive(s.id));
    return () => {};
  }

  root.setAttribute("data-arrivals", "");
  arrive("summit");
  if (mode === "full") return () => root.removeAttribute("data-arrivals");

  // Phones: enter when the top of a stop comes up the screen, arrive by mid-screen.
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && arrive(e.target.id)),
    { rootMargin: "0px 0px -30% 0px" },
  );
  sections.forEach((s) => io.observe(s));
  return () => {
    io.disconnect();
    root.removeAttribute("data-arrivals");
  };
}
