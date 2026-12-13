"use client";

import { useEffect, useRef, useState } from "react";
import { useSlopeMode } from "@/lib/slope/mode";
import { clamp } from "@/lib/slope/ride";

/** How fast each ridge layer moves compared with the page (0 = fixed, 1 = with the page). */
const FAR = 0.12;
const NEAR = 0.26;

/** Deterministic random numbers, so the ridges look the same on every visit. */
function rng(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Ridge = { edge: string; fill: string };

/** Jagged manga mountain ranges, one every `gap` px down a layer `height` px tall. */
function ridges(width: number, height: number, gap: number, peak: number, seed: number): Ridge[] {
  const rand = rng(seed);
  const out: Ridge[] = [];
  for (let base = gap * 0.75; base < height + peak; base += gap * (0.85 + rand() * 0.3)) {
    let x = -40;
    let edge = `M${x},${base.toFixed(0)}`;
    while (x < width + 40) {
      const h = peak * (0.35 + rand() * 0.65);
      x += 40 + rand() * 90;
      edge += ` L${x.toFixed(0)},${(base - h).toFixed(0)}`;
      x += 30 + rand() * 80;
      edge += ` L${x.toFixed(0)},${(base - h * (0.2 + rand() * 0.35)).toFixed(0)}`;
    }
    out.push({ edge, fill: `${edge} L${x.toFixed(0)},${(base + 140).toFixed(0)} L-40,${(base + 140).toFixed(0)} Z` });
  }
  return out;
}

type Layout = { width: number; far: Ridge[]; near: Ridge[]; farH: number; nearH: number };

/**
 * Behind the slope: two layers of distant ridges that drift slower than the page (depth), and
 * the light of a day passing, bright morning at the summit to warm evening at the lodge.
 * Only transform and opacity change on scroll. Reduced motion keeps the light but not the drift.
 */
export default function SlopeBackdrop() {
  const mode = useSlopeMode();
  const [layout, setLayout] = useState<Layout | null>(null);
  const farRef = useRef<SVGSVGElement>(null);
  const nearRef = useRef<SVGSVGElement>(null);
  const dawnRef = useRef<HTMLDivElement>(null);
  const duskRef = useRef<HTMLDivElement>(null);

  // Build the ranges for this page height and width; rebuild when either changes.
  useEffect(() => {
    let timer = 0;
    const build = () => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const vh = window.innerHeight;
      const width = window.innerWidth;
      const farH = Math.ceil(max * FAR + vh);
      const nearH = Math.ceil(max * NEAR + vh);
      setLayout({ width, farH, nearH, far: ridges(width, farH, 520, 90, 7), near: ridges(width, nearH, 640, 130, 19) });
    };
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 150);
    };
    build();
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // Scroll: drift the ridges (unless reduced motion) and pass the light from morning to evening.
  useEffect(() => {
    if (!layout) return;
    const drift = mode !== "still";
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = clamp(y / max, 0, 1);
      if (drift) {
        if (farRef.current) farRef.current.style.transform = `translate3d(0, ${(-y * FAR).toFixed(1)}px, 0)`;
        if (nearRef.current) nearRef.current.style.transform = `translate3d(0, ${(-y * NEAR).toFixed(1)}px, 0)`;
      }
      if (dawnRef.current) dawnRef.current.style.opacity = clamp(1 - p * 2.2, 0, 1).toFixed(3);
      if (duskRef.current) duskRef.current.style.opacity = Math.pow(clamp((p - 0.45) / 0.55, 0, 1), 1.3).toFixed(3);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [layout, mode]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Light: morning glow from the top right, evening warmth rising from below */}
      <div
        ref={dawnRef}
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 70% at 85% -10%, rgba(255, 247, 232, 0.95), rgba(255, 247, 232, 0) 60%)" }}
      />
      <div
        ref={duskRef}
        className="absolute inset-0"
        style={{
          opacity: 0,
          background:
            "linear-gradient(180deg, rgba(214, 214, 236, 0.55) 0%, rgba(233, 214, 214, 0.55) 55%, rgba(246, 205, 168, 0.75) 100%)",
        }}
      />

      {layout && (
        <>
          <svg
            ref={farRef}
            className="absolute left-0 top-0 will-change-transform"
            width={layout.width}
            height={layout.farH}
            viewBox={`0 0 ${layout.width} ${layout.farH}`}
          >
            {layout.far.map((r, i) => (
              <g key={i}>
                <path d={r.fill} fill="rgba(143, 182, 214, 0.10)" />
                <path d={r.edge} fill="none" stroke="var(--ink)" strokeOpacity="0.10" strokeWidth="1.2" strokeLinejoin="round" />
              </g>
            ))}
          </svg>
          <svg
            ref={nearRef}
            className="absolute left-0 top-0 will-change-transform"
            width={layout.width}
            height={layout.nearH}
            viewBox={`0 0 ${layout.width} ${layout.nearH}`}
          >
            {layout.near.map((r, i) => (
              <g key={i}>
                <path d={r.fill} fill="rgba(143, 182, 214, 0.16)" />
                <path d={r.edge} fill="none" stroke="var(--ink)" strokeOpacity="0.18" strokeWidth="1.6" strokeLinejoin="round" />
              </g>
            ))}
          </svg>
        </>
      )}
    </div>
  );
}
