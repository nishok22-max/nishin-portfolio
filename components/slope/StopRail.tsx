"use client";

import { useEffect, useRef, useState } from "react";
import { site, type StopId } from "@/content/site";
import { scrollToTarget, useLenis } from "@/lib/lenis";
import { POSES, type PoseId } from "@/lib/slope/assets";

/** Tracks which stop is crossing the middle of the viewport. */
function useActiveStop(): StopId {
  const [active, setActive] = useState<StopId>("summit");
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-stop]"));
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.getAttribute("data-stop") as StopId));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return active;
}

/** The mini skier's pose at each stop (top bar on phones). */
const STOP_POSE: Record<StopId, PoseId> = {
  summit: "pushoff",
  ridge: "glide",
  gates: "carve",
  glacier: "jump",
  basecamp: "carve",
  lodge: "stop",
};
const MOBILE_POSES = Array.from(new Set(Object.values(STOP_POSE)));

/** Where each stop sits along the scroll, 0–1, for the ticks on the progress line. */
function useStopTicks(): number[] {
  const [ticks, setTicks] = useState<number[]>(() => site.stops.map((_, i) => i / (site.stops.length - 1)));
  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      setTicks(
        site.stops.map((s) => {
          const el = document.getElementById(s.id);
          return el ? Math.min(1, Math.max(0, (el.getBoundingClientRect().top + window.scrollY - 80) / max)) : 0;
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);
  return ticks;
}

/** Scroll progress 0–1, written straight to a CSS variable (no re-renders). */
function useProgressVar(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

export default function StopRail() {
  const lenis = useLenis();
  const active = useActiveStop();
  const barRef = useRef<HTMLDivElement>(null);
  useProgressVar(barRef);
  const ticks = useStopTicks();
  const pose = STOP_POSE[active];
  // Keep every pose fetched so far mounted, so switching back is instant.
  const [seen] = useState(() => new Set<PoseId>());
  seen.add(pose);
  const total = String(site.stops.length).padStart(2, "0");
  const current = site.stops.find((s) => s.id === active)!;

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    scrollToTarget(lenis, id);
  };

  return (
    <>
      {/* Desktop: vertical stop rail */}
      <nav aria-label="Slope stops" className="rail fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 lg:block">
        <span className="absolute bottom-3 left-[7px] top-3 w-[2px] bg-[var(--ink)]" aria-hidden="true" />
        <ol className="relative flex flex-col gap-7">
          {site.stops.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => go(e, s.id)}
                aria-current={active === s.id ? "step" : undefined}
                className="flex items-center gap-3"
              >
                <span className="rail-dot block h-4 w-4 rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--paper)]" />
                <span className="rail-label caption !py-[0.2em] !text-[0.7rem]">
                  <b>{s.index}</b> {s.name}
                  <span className="sr-only"> — {s.section}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Desktop: quick links, top right */}
      <nav aria-label="Primary" className="fixed right-5 top-5 z-40 hidden lg:block">
        <ul className="flex border-[2.5px] border-[var(--ink)] bg-[var(--paper)] font-mono text-[0.78rem] uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)]">
          {[
            ["gates", "Work"],
            ["ridge", "About"],
            ["lodge", "Contact"],
          ].map(([id, label]) => (
            <li key={id} className="border-r-[2px] border-[var(--ink)] last:border-r-0">
              <a href={`#${id}`} onClick={(e) => go(e, id)} className="block px-4 py-2 hover:bg-[var(--ice)]/40">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile and tablet: top bar with the current stop, and a skier riding a progress line past each stop */}
      <div
        ref={barRef}
        className="fixed inset-x-0 top-0 z-40 h-[72px] border-b-[2.5px] border-[var(--ink)] bg-[var(--paper)] lg:hidden"
        style={{ ["--p" as string]: 0 }}
      >
        <div className="flex h-10 items-center justify-between px-4">
          <a href="#summit" onClick={(e) => go(e, "summit")} className="display text-[1.4rem]">
            {site.name}.
          </a>
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em]" aria-live="polite">
            <span className="bg-[var(--ink)] px-1.5 py-0.5 text-[var(--paper)]">
              {current.index} / {total}
            </span>{" "}
            {current.name}
          </p>
        </div>
        <div className="relative mx-6 h-[29px]" aria-hidden="true">
          {/* track, filled part, stop ticks */}
          <span className="absolute inset-x-0 bottom-[6px] h-[2px] bg-[var(--ink)] opacity-20" />
          <span
            className="absolute bottom-[6px] left-0 h-[2px] bg-[var(--accent)]"
            style={{ width: "calc(var(--p) * 100%)" }}
          />
          {ticks.map((t, i) => (
            <span
              key={site.stops[i].id}
              className={`absolute bottom-[3px] h-2 w-2 -translate-x-1/2 rounded-full border-2 border-[var(--ink)] ${
                site.stops[i].id === active ? "bg-[var(--accent)]" : "bg-[var(--paper)]"
              }`}
              style={{ left: `${t * 100}%` }}
            />
          ))}
          {/* the skier: pose changes at each stop; drawn facing left, mirrored to ride right */}
          <div
            className="absolute bottom-[7px] h-[24px]"
            style={{ left: "calc(var(--p) * 100%)", transform: "translateX(-50%) scaleX(-1)" }}
          >
            {MOBILE_POSES.map((id) => (
              <img
                key={id}
                src={id === pose || seen.has(id) ? POSES[id].file(320) : undefined}
                alt=""
                width={POSES[id].w}
                height={POSES[id].h}
                className="absolute bottom-0 left-1/2 h-[24px] w-auto max-w-none -translate-x-1/2 transition-opacity duration-200"
                style={{ opacity: id === pose ? 1 : 0 }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
