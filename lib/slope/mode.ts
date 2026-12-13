"use client";

import { useEffect, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQueries";

/**
 * full  — desktop: the skier rides the slope, panels slide in.
 * lite  — mobile, tablet or low-power device: light fades, progress-bar skier.
 * still — reduced motion: no movement at all; static skiers at each flag.
 */
export type SlopeMode = "full" | "lite" | "still";

/** Matches Tailwind's lg breakpoint (56rem) set in styles/globals.css. */
export const DESKTOP_QUERY = "(min-width: 896px)";
export const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Low-power guess. Thresholds are assumptions to tune with real devices:
 * Data Saver on, 2 or fewer CPU cores, or 2 GB or less memory
 * (deviceMemory is Chromium-only, so it's a bonus signal).
 */
export function isLowPower(): boolean {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (n.connection?.saveData) return true;
  if ((n.hardwareConcurrency ?? 8) <= 2) return true;
  if (typeof n.deviceMemory === "number" && n.deviceMemory <= 2) return true;
  return false;
}

/** Current slope mode. Starts as "still" on the server so nothing animates before hydration. */
export function useSlopeMode(): SlopeMode {
  const reduce = useMediaQuery(REDUCE_QUERY, true);
  const desktop = useMediaQuery(DESKTOP_QUERY, false);
  const [lowPower, setLowPower] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setLowPower(isLowPower());
    setMounted(true);
  }, []);

  if (!mounted || reduce) return "still";
  return desktop && !lowPower ? "full" : "lite";
}
