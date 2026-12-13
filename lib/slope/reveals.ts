"use client";

import { gsap } from "@/lib/gsap";
import type { SlopeMode } from "./mode";

/**
 * Panels slide in from their own side as the skier arrives (full),
 * or simply fade up (lite). Still mode never calls this.
 * Call inside a gsap context so everything reverts cleanly.
 */
export function setupReveals(mode: Exclude<SlopeMode, "still">) {
  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
    const side = el.closest<HTMLElement>("[data-panel-side]")?.dataset.panelSide;
    const from: gsap.TweenVars =
      mode === "full"
        ? { autoAlpha: 0, x: side === "left" ? -70 : 70, duration: 0.9, ease: "expo.out" }
        : { autoAlpha: 0, y: 28, duration: 0.6, ease: "power2.out" };

    gsap.from(el, {
      ...from,
      scrollTrigger: { trigger: el, start: "top 82%", once: true },
    });
  });
}
