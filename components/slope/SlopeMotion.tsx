"use client";

import { useEffect } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useSlopeMode } from "@/lib/slope/mode";
import { setupArrivals } from "@/lib/slope/arrivals";
import { setupReveals } from "@/lib/slope/reveals";
import SkierRide from "./SkierRide";

/** Picks the motion level for this device and runs it. Renders nothing in still mode. */
export default function SlopeMotion() {
  const mode = useSlopeMode();

  // Arrival moments: the ride fires them on desktop; phones use scroll position; still mode shows end states.
  useEffect(() => setupArrivals(mode), [mode]);

  useGSAP(
    () => {
      if (mode === "still") return;
      const ctx = gsap.context(() => setupReveals(mode));
      return () => ctx.revert();
    },
    { dependencies: [mode], revertOnUpdate: true },
  );

  return mode === "full" ? <SkierRide /> : null;
}
