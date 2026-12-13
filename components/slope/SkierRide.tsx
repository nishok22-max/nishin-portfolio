"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { DROPIN, POSES, type PoseId } from "@/lib/slope/assets";
import { clamp, ease01, facingAt, hopAt, lerp, linePath, measureLine, poseAt, xAt, type Line } from "@/lib/slope/ride";
import { arrive, enter } from "@/lib/slope/arrivals";
import { SnowSpray } from "@/lib/slope/spray";

const POSE_IDS = Object.keys(POSES) as PoseId[];
/** Skier height on screen while riding, in px. */
const RIDE_H = 150;
/** Where the camera keeps the skier: this fraction down the viewport. */
const FOLLOW = 0.45;
/** Sprite pixels → CSS pixels, so the clip's skier matches the stills' size. */
const DROP_K = RIDE_H / DROPIN.skierH;

/** Spring stiffness for the skier catching up with the scroll (rad/s). Lower = heavier. */
const SPRING = 11;
/** The skier may trail the camera by at most this fraction of the screen. */
const MAX_LAG = 0.22;
/** Time constants (s) for turning and banking. */
const TURN_T = 0.11;
const LEAN_T = 0.14;

/** Frame-rate independent exponential approach. */
const approach = (cur: number, target: number, dt: number, tau: number) => cur + (target - cur) * (1 - Math.exp(-dt / tau));

/**
 * Desktop ride: the skier leaves the summit and follows the ski line down the page as you
 * scroll, leaving a dotted trail. It has weight (a spring behind the scroll), carves S-turns,
 * banks into them, turns instead of flipping, jumps the glacier and kicks up snow.
 * Purely decorative (aria-hidden); every bit of content is readable without it.
 */
export default function SkierRide() {
  const trailRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGRectElement>(null);
  const skierRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sprayRef = useRef<HTMLCanvasElement>(null);
  const [allPoses, setAllPoses] = useState(false);

  // The first pose is already cached from the hero; fetch the rest once the page is idle.
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setAllPoses(true)) : window.setTimeout(() => setAllPoses(true), 1200);
    return () => {
      if (!w.requestIdleCallback) window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    const root = skierRef.current?.closest("main");
    const skier = skierRef.current;
    const sprayCanvas = sprayRef.current;
    if (!root || !skier || !sprayCanvas) return;
    document.documentElement.setAttribute("data-ride", "");

    let line: Line | null = null;
    let rootTop = 0;

    // Motion state
    let scrollTarget = window.scrollY; // where the page is
    let scrollCur = scrollTarget; // where the skier "is" (springs after the page)
    let scrollVel = 0;
    let flip = 1; // animated -1…1; passes through 0 mid-turn
    let lean = 0;
    let lastY = 0;
    let wasAirborne = false;
    let lastPose: PoseId | "dropin" | null = null;
    let lastFrame = -1;
    let raf = 0;
    let prevT = 0;

    const spray = new SnowSpray(sprayCanvas);

    // Drop-in clip: loads after idle; until it's decoded the ride simply uses the poses.
    let sprite: HTMLImageElement | null = null;
    const ctx = canvasRef.current?.getContext("2d") ?? null;
    const hasIdle = "requestIdleCallback" in window;
    const loadSprite = () => {
      const img = new Image();
      img.src = DROPIN.src;
      img.decode().then(
        () => {
          sprite = img;
          wake();
        },
        () => {},
      );
    };
    const idleId = hasIdle ? window.requestIdleCallback(loadSprite) : window.setTimeout(loadSprite, 1200);

    const drawFrame = (i: number) => {
      if (!ctx || !sprite || i === lastFrame) return;
      const { cols, cellW, cellH } = DROPIN;
      ctx.clearRect(0, 0, cellW, cellH);
      ctx.drawImage(sprite, (i % cols) * cellW, Math.floor(i / cols) * cellH, cellW, cellH, 0, 0, cellW, cellH);
      lastFrame = i;
    };

    const imgs = new Map<PoseId, HTMLElement>();
    skier.querySelectorAll<HTMLElement>("[data-pose]").forEach((el) => imgs.set(el.dataset.pose as PoseId, el));

    const showPose = (pose: PoseId | "dropin") => {
      if (pose === lastPose) return;
      imgs.forEach((el, id) => (el.style.opacity = id === pose ? "1" : "0"));
      if (canvasRef.current) canvasRef.current.style.opacity = pose === "dropin" ? "1" : "0";
      lastPose = pose;
    };

    /** Where the skier should be for a given (smoothed) scroll position. */
    const place = (scroll: number) => {
      const a = line!.anchors;
      const top = a[0].y;
      const end = a[a.length - 1].y;
      const vh = window.innerHeight;
      const max = ScrollTrigger.maxScroll(window);
      // Leave the summit gradually, follow the camera, then settle at the lodge.
      const start = ease01(scroll / (0.7 * vh));
      const settle = ease01((scroll - (max - 0.7 * vh)) / (0.7 * vh));
      let y = lerp(top, scroll + FOLLOW * vh - rootTop, start);
      y = clamp(lerp(y, end, settle), top, end);
      return { y, start, drop: clamp(scroll / (0.45 * vh), 0, 1), atEnd: y >= end - 1 };
    };

    const step = (now: number) => {
      raf = 0;
      if (!line) return;
      const dt = Math.min(0.05, prevT ? (now - prevT) / 1000 : 1 / 60);
      prevT = now;
      const vh = window.innerHeight;

      // 1. Weight: a critically damped spring pulls the skier after the page.
      const acc = SPRING * SPRING * (scrollTarget - scrollCur) - 2 * SPRING * scrollVel;
      scrollVel += acc * dt;
      scrollCur += scrollVel * dt;
      scrollCur = clamp(scrollCur, scrollTarget - MAX_LAG * vh, scrollTarget + MAX_LAG * vh);

      const a = line.anchors;
      const { y, start, drop, atEnd } = place(scrollCur);
      const x = xAt(a, y);
      const speed = Math.abs(y - lastY) / dt; // px/s down the slope
      // Arrivals: passing a stop's flag on the way down stamps its caption and kicks up snow.
      if (y > lastY) {
        for (const f of a) {
          if (f.enter && f.y > lastY && f.y <= y) enter(f.enter);
          if (f.stop && f.y > lastY && f.y <= y && arrive(f.stop)) {
            spray.burst(f.x + root.getBoundingClientRect().left, f.y + rootTop - window.scrollY, 26);
          }
        }
      }
      lastY = y;

      // 2. Turning: ease the mirror through 0 so a direction change reads as a turn.
      const facing = facingAt(a, y);
      flip = approach(flip, facing, dt, TURN_T);
      // 3. Banking: lean into the line's angle, more at speed.
      const slope = (xAt(a, y + 12) - xAt(a, y - 12)) / 24;
      const leanTarget = clamp(slope * 20, -17, 17) * (0.55 + 0.45 * Math.min(1, speed / 500));
      lean = approach(lean, leanTarget, dt, LEAN_T);
      // 4. Air: the glacier jump lifts off the line; snow chatter shakes a little at speed.
      const hop = hopAt(a, y);
      const chatter = hop > 0 ? 0 : Math.sin(now / 42) * Math.min(1.2, speed / 900);
      const scale = lerp(line.startHeight / RIDE_H, 1, start);

      let pose: PoseId | "dropin" = poseAt(a, y);
      if (start < 0.12) pose = "pushoff";
      if (sprite && drop > 0.02 && drop < 1) {
        pose = "dropin";
        drawFrame(Math.min(DROPIN.frames - 1, Math.floor(drop * DROPIN.frames)));
      }
      if (atEnd) pose = "stop";
      showPose(pose);

      // Never let the mirror collapse to a sliver: keep a little width mid-turn.
      const sx = Math.abs(flip) < 0.12 ? (flip < 0 ? -0.12 : 0.12) : flip;
      skier.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - hop + chatter).toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg) scale(${(scale * sx).toFixed(3)}, ${scale.toFixed(3)})`;
      clipRef.current?.setAttribute("height", Math.max(0, y).toFixed(1));

      // 5. Snow: spray off the skis when carving at speed, and a puff on landing.
      const sxScreen = x + root.getBoundingClientRect().left;
      const syScreen = y + rootTop - window.scrollY;
      const turning = Math.abs(flip) < 0.85;
      if (hop === 0 && pose !== "dropin" && pose !== "pushoff") {
        if (speed > 140) spray.emit(sxScreen, syScreen, flip, Math.min(1, speed / 900) + (turning ? 0.6 : 0), dt);
        if (wasAirborne) spray.burst(sxScreen, syScreen, 22);
      }
      wasAirborne = hop > 2;
      spray.step(dt);

      const settled =
        Math.abs(scrollTarget - scrollCur) < 0.3 &&
        Math.abs(scrollVel) < 2 &&
        Math.abs(flip - facing) < 0.01 &&
        Math.abs(lean - leanTarget) < 0.05 &&
        !spray.active;
      if (settled) prevT = 0;
      else wake();
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const measure = () => {
      line = measureLine(root);
      rootTop = root.getBoundingClientRect().top + window.scrollY;
      spray.resize();
      if (!line) return;
      trailRef.current?.setAttribute("viewBox", `0 0 ${root.offsetWidth} ${root.offsetHeight}`);
      pathRef.current?.setAttribute("d", linePath(line.anchors));
      lastY = place(scrollCur).y;
      flip = facingAt(line.anchors, lastY);
      // Stops already behind the skier (e.g. after a reload mid-page) count as arrived.
      line.anchors.forEach((f) => {
        if (f.enter && f.y <= lastY) enter(f.enter);
        if (f.stop && f.y <= lastY) arrive(f.stop);
      });
      wake();
    };

    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        scrollTarget = self.scroll();
        wake();
      },
    });
    ScrollTrigger.addEventListener("refresh", measure);
    measure();
    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(root);
    window.addEventListener("resize", spray.resize);

    return () => {
      st.kill();
      cancelAnimationFrame(raf);
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      ScrollTrigger.removeEventListener("refresh", measure);
      ro.disconnect();
      window.removeEventListener("resize", spray.resize);
      document.documentElement.removeAttribute("data-ride");
    };
  }, []);

  return (
    <>
      {/* Dotted trail, drawn behind the panels up to the skier */}
      <svg ref={trailRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="trail-clip">
            <rect ref={clipRef} x="0" y="0" width="100%" height="0" />
          </clipPath>
        </defs>
        <path
          ref={pathRef}
          clipPath="url(#trail-clip)"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeDasharray="2 11"
          strokeLinecap="round"
        />
      </svg>

      {/* Snow spray, drawn in screen space just under the skier */}
      <canvas ref={sprayRef} className="pointer-events-none fixed inset-0 z-20 h-full w-full" aria-hidden="true" />

      {/* The skier: a zero-size anchor at the ski tips' contact point */}
      <div
        ref={skierRef}
        className="pointer-events-none absolute left-0 top-0 z-30 h-0 w-0 will-change-transform"
        style={{ transformOrigin: "0 0" }}
        aria-hidden="true"
      >
        <div className="skier-breathe absolute left-0 top-0 h-0 w-0">
          <canvas
            ref={canvasRef}
            width={DROPIN.cellW}
            height={DROPIN.cellH}
            className="pose-fade absolute max-w-none"
            style={{
              left: -DROPIN.anchorX * DROP_K,
              top: -DROPIN.anchorY * DROP_K,
              width: DROPIN.cellW * DROP_K,
              height: DROPIN.cellH * DROP_K,
              opacity: 0,
            }}
          />
          {POSE_IDS.map((id) => {
            const p = POSES[id];
            const load = id === "pushoff" || allPoses;
            return (
              <img
                key={id}
                data-pose={id}
                src={load ? p.file(320) : undefined}
                srcSet={load ? `${p.file(320)} 320w, ${p.file(640)} 640w` : undefined}
                sizes="200px"
                alt=""
                width={p.w}
                height={p.h}
                decoding="async"
                className="pose-fade absolute bottom-0 left-0 max-w-none"
                style={{ height: RIDE_H, width: "auto", transform: "translateX(-50%)", opacity: id === "pushoff" ? 1 : 0 }}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
