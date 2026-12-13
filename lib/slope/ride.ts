import type { PoseId } from "./assets";

/** A point on the ski line, in pixels relative to the top-left of <main>. */
export type Anchor = {
  x: number;
  y: number;
  pose: PoseId;
  /** Set where the line enters a stop's lane: that section's id. */
  enter?: string;
  /** Set on flag anchors: the id of the section whose flag this is. */
  stop?: string;
};

export type Line = {
  anchors: Anchor[];
  /** Summit skier box height on screen, used to hand over from the hero at the same size. */
  startHeight: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease01 = (t: number) => smooth(clamp(t, 0, 1));

/** Lane changes wider than this many px count as crossing the slope. */
const CROSSING_PX = 80;
/** How far left the skier drops off the summit before swinging to the first stop. */
const DROP_SHIFT_PX = 110;

/**
 * Measure the ski line from the page: the summit skier, then for each stop the
 * top of its section, its flag, and the bottom of its section, all in its lane.
 * Lane changes happen in the gaps between sections, never across text.
 */
export function measureLine(root: HTMLElement): Line | null {
  const box = root.getBoundingClientRect();
  const rel = (r: DOMRect, fx: number, fy: number) => ({
    x: r.left - box.left + r.width * fx,
    y: r.top - box.top + r.height * fy,
  });

  const summitImg = root.querySelector<SVGGraphicsElement>("[data-skier]");
  if (!summitImg) return null;
  const s = summitImg.getBoundingClientRect();
  const anchors: Anchor[] = [{ ...rel(s, 0.5, 1), pose: "pushoff" }];

  const sections = Array.from(root.querySelectorAll<HTMLElement>("section[data-panel-side]"));

  // Drop off the summit to the left first, the way the hero art and drop-in clip face,
  // then swing back across to the first stop's lane.
  if (sections[0]) {
    const summit = anchors[0];
    const firstTop = sections[0].getBoundingClientRect().top - box.top;
    anchors.push({ x: summit.x - DROP_SHIFT_PX, y: lerp(summit.y, firstTop, 0.55), pose: "glide" });
  }
  sections.forEach((section, i) => {
    const flag = section.querySelector<HTMLElement>("[data-flag]");
    if (!flag) return;
    const f = rel(flag.getBoundingClientRect(), 0, 0);
    const sec = section.getBoundingClientRect();
    const top = sec.top - box.top;
    const bottom = sec.bottom - box.top;
    const prev = anchors[anchors.length - 1];
    const crossing = Math.abs(f.x - prev.x) > CROSSING_PX;
    const isLast = i === sections.length - 1;
    const inLane: PoseId = section.id.startsWith("gate") ? "carve" : "glide";
    const travel: PoseId = crossing ? (section.id === "glacier" ? "jump" : "carve") : "glide";

    anchors.push({ x: f.x, y: top, pose: travel, enter: section.id });
    anchors.push({ x: f.x, y: f.y, pose: isLast ? "stop" : inLane, stop: section.id });
    if (!isLast) anchors.push({ x: f.x, y: bottom, pose: inLane });
  });

  return anchors.length > 1 ? { anchors, startHeight: s.height } : null;
}

/** Index of the segment containing y (anchors are sorted top to bottom). */
function segmentAt(a: Anchor[], y: number): number {
  for (let i = 0; i < a.length - 1; i++) if (y <= a[i + 1].y) return i;
  return a.length - 2;
}

/** Half-width of the S-turns the skier carves inside a lane, in px. */
const WEAVE_PX = 48;
/** Roughly how much height one turn (left→right or right→left) takes, in px. */
const TURN_PX = 320;

/**
 * x of the ski line at height y: an S-curve between neighbouring anchors. Straight runs
 * inside a lane get gentle S-turns (zero at both ends, so the line still passes every
 * flag), because a skier drawn side-on never goes straight down.
 */
export function xAt(a: Anchor[], y: number): number {
  const i = segmentAt(a, y);
  const p = a[i];
  const q = a[i + 1];
  const h = q.y - p.y;
  const t = h <= 0 ? 1 : clamp((y - p.y) / h, 0, 1);
  let x = lerp(p.x, q.x, ease01(t));
  if (Math.abs(q.x - p.x) < 2 && h > TURN_PX * 0.7) {
    const turns = Math.max(1, Math.round(h / TURN_PX));
    x += WEAVE_PX * Math.sin(Math.PI * turns * t);
  }
  return x;
}

/**
 * Which way the skier faces at height y: 1 = left (as drawn), -1 = mirrored to face right.
 * Follows the line's local direction; where the line runs straight down it keeps the
 * direction of the last segment that wasn't straight, so it never depends on scroll history.
 */
export function facingAt(a: Anchor[], y: number): 1 | -1 {
  const dx = xAt(a, y + 8) - xAt(a, y - 8);
  if (Math.abs(dx) > 1.5) return dx < 0 ? 1 : -1;
  for (let i = segmentAt(a, y); i >= 0; i--) {
    const d = a[i + 1].x - a[i].x;
    if (Math.abs(d) > 2) return d < 0 ? 1 : -1;
  }
  return 1;
}

/** Height of the jump arc at y (px off the snow), on segments that end in a jump pose. */
export function hopAt(a: Anchor[], y: number): number {
  const i = segmentAt(a, y);
  const p = a[i];
  const q = a[i + 1];
  if (q.pose !== "jump" || q.y <= p.y) return 0;
  const t = clamp((y - p.y) / (q.y - p.y), 0, 1);
  // Take off once clear of the panel above, land just before the next stop.
  const u = clamp((t - 0.38) / 0.5, 0, 1);
  return u > 0 && u < 1 ? 46 * Math.sin(Math.PI * u) : 0;
}

/** Pose while travelling at height y: the pose of the anchor being skied towards. */
export function poseAt(a: Anchor[], y: number): PoseId {
  return a[segmentAt(a, y) + 1].pose;
}

/** SVG path for the whole ski line, sampled every `step` px. */
export function linePath(a: Anchor[], step = 14): string {
  const y0 = a[0].y;
  const y1 = a[a.length - 1].y;
  let d = `M${a[0].x.toFixed(1)},${y0.toFixed(1)}`;
  for (let y = y0 + step; y < y1; y += step) d += `L${xAt(a, y).toFixed(1)},${y.toFixed(1)}`;
  return d + `L${a[a.length - 1].x.toFixed(1)},${y1.toFixed(1)}`;
}

export { clamp };
