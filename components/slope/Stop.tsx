import type { ReactNode } from "react";
import { site, type StopId } from "@/content/site";
import type { PoseId } from "@/lib/slope/assets";
import Lane from "./Lane";

type Props = {
  /** Stop this panel belongs to (drives the caption and the rail). */
  stop: StopId;
  /** Anchor id; defaults to the stop id. Gates use their own ids. */
  id?: string;
  /** Side the content panel sits on; the open slope lane takes the other side. */
  side: "left" | "right";
  /** Text on the lane flag, e.g. "02" or "G1". */
  flag: string;
  pose: PoseId;
  /** Optional caption override, e.g. "Gate 1 / 3". */
  caption?: string;
  lodge?: boolean;
  labelledBy: string;
  /** Omit the stop marker when several panels share one stop (gates 2 and 3). */
  marker?: boolean;
  children: ReactNode;
};

/** One stop on the slope: a manga panel beside an open lane with a flag. */
export default function Stop({ stop, id, side, flag, pose, caption, lodge, labelledBy, marker = true, children }: Props) {
  const meta = site.stops.find((s) => s.id === stop)!;
  const total = String(site.stops.length).padStart(2, "0");
  const panelLeft = side === "left";

  return (
    <section
      id={id ?? stop}
      aria-labelledby={labelledBy}
      data-stop={marker ? stop : undefined}
      data-panel-side={side}
      className="stop relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
    >
      <div
        data-reveal=""
        className={`panel ${panelLeft ? "" : "panel--flip"} p-[clamp(24px,3.4vw,56px)] lg:col-span-8 ${
          panelLeft ? "lg:order-1" : "lg:order-2"
        }`}
      >
        <p className="caption stop-stamp mb-8">
          <b>
            Stop {meta.index} / {total}
          </b>{" "}
          {caption ?? meta.name}
        </p>
        {children}
      </div>
      {/* The lodge sits at the bottom of its panel so the run always ends in view, even on short screens. */}
      <div className={`lg:col-span-4 ${panelLeft ? "lg:order-2" : "lg:order-1"} ${lodge ? "lg:mb-16 lg:self-end" : ""}`}>
        <Lane label={flag} pose={pose} faceRight={!panelLeft} lodge={lodge} />
      </div>
    </section>
  );
}
