"use client";

import { useEffect, useRef, useState } from "react";
import { DROPIN_SM } from "@/lib/slope/assets";
import { isLowPower, useSlopeMode } from "@/lib/slope/mode";
import { clamp, ease01 } from "@/lib/slope/ride";

type Props = {
  /** Ski contact point of the still skier, in the scene's SVG units. */
  anchor: { x: number; y: number };
  /** Height of the still skier, in SVG units. */
  height: number;
  /** The ski line to ride down, starting at the anchor. */
  path: string;
};

const ROWS = Math.ceil(DROPIN_SM.frames / DROPIN_SM.cols);

/**
 * Phones and tablets: as the summit scene scrolls up the screen, the skier plays the
 * drop-in clip and rides down the drawn ski line, all inside the scene. It never
 * leaves the picture, so it can't cover text. Off for desktop (the full ride takes
 * over), low-power devices and reduced motion.
 */
export default function SummitDropIn({ anchor, height, path }: Props) {
  const mode = useSlopeMode();
  const [on, setOn] = useState(false);
  const pathRef = useRef<SVGPathElement>(null);
  const moverRef = useRef<SVGGElement>(null);
  const imgRef = useRef<SVGImageElement>(null);

  useEffect(() => {
    if (mode !== "lite" || isLowPower()) return;
    let cancelled = false;
    const img = new Image();
    img.src = DROPIN_SM.src;
    img.decode().then(
      () => !cancelled && setOn(true),
      () => {},
    );
    return () => {
      cancelled = true;
      setOn(false);
    };
  }, [mode]);

  useEffect(() => {
    const p = pathRef.current;
    const mover = moverRef.current;
    const frameImg = imgRef.current;
    const scene = p?.ownerSVGElement;
    if (!on || !p || !mover || !frameImg || !scene) return;
    document.documentElement.setAttribute("data-dropin", "");

    const len = p.getTotalLength();
    const { frames, cols, cellW, cellH } = DROPIN_SM;
    let flip = 1;
    let lastFrame = -1;
    let raf = 0;
    let prevT = 0;
    let prog = -1; // smoothed progress; trails the scroll a little so the skier has weight

    const render = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, prevT ? (now - prevT) / 1000 : 1 / 60);
      prevT = now;
      const vh = window.innerHeight;
      const top = scene.getBoundingClientRect().top;
      // 0 when the scene's top is low on the screen, 1 when it has scrolled near the top.
      const target = clamp((0.8 * vh - top) / (0.7 * vh), 0, 1);
      prog = prog < 0 ? target : prog + (target - prog) * (1 - Math.exp(-dt / 0.16));

      const frame = Math.min(frames - 1, Math.floor(clamp(prog / 0.4, 0, 1) * frames));
      if (frame !== lastFrame) {
        frameImg.setAttribute("x", String(-(frame % cols) * cellW));
        frameImg.setAttribute("y", String(-Math.floor(frame / cols) * cellH));
        lastFrame = frame;
      }

      const d = ease01((prog - 0.15) / 0.85) * len * 0.82;
      const pt = p.getPointAtLength(d);
      const ahead = p.getPointAtLength(Math.min(len, d + 6));
      const behind = p.getPointAtLength(Math.max(0, d - 6));
      const dx = ahead.x - behind.x;
      // The art faces left; ease the mirror through the turn instead of snapping it.
      const facing = Math.abs(dx) > 1 ? (dx < 0 ? 1 : -1) : Math.sign(flip) || 1;
      flip += (facing - flip) * (1 - Math.exp(-dt / 0.1));
      const sx = Math.abs(flip) < 0.12 ? (flip < 0 ? -0.12 : 0.12) : flip;
      const lean = Math.max(-14, Math.min(14, (dx / 12) * 10));
      mover.setAttribute(
        "transform",
        `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${lean.toFixed(1)}) scale(${sx.toFixed(3)} 1)`,
      );

      if (Math.abs(target - prog) > 0.001 || Math.abs(flip - facing) > 0.01) onScroll();
      else prevT = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      document.documentElement.removeAttribute("data-dropin");
    };
  }, [on]);

  const k = height / DROPIN_SM.skierH;
  return (
    <g style={{ display: on ? undefined : "none" }}>
      <path ref={pathRef} d={path} fill="none" stroke="none" />
      <g ref={moverRef} transform={`translate(${anchor.x} ${anchor.y})`}>
        <svg
          x={-DROPIN_SM.anchorX * k}
          y={-DROPIN_SM.anchorY * k}
          width={DROPIN_SM.cellW * k}
          height={DROPIN_SM.cellH * k}
          viewBox={`0 0 ${DROPIN_SM.cellW} ${DROPIN_SM.cellH}`}
          overflow="hidden"
        >
          <image
            ref={imgRef}
            href={on ? DROPIN_SM.src : undefined}
            width={DROPIN_SM.cellW * DROPIN_SM.cols}
            height={DROPIN_SM.cellH * ROWS}
          />
        </svg>
      </g>
    </g>
  );
}
