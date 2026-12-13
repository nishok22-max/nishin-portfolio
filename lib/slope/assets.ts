/** Skier pose images (cut out by scripts/cutout-skier.py). Sizes are the 640px exports. */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type PoseId = "pushoff" | "glide" | "carve" | "jump" | "stop";

export const POSES: Record<PoseId, { file: (size: 320 | 640) => string; w: number; h: number; alt: string }> = {
  pushoff: { file: (s) => `${base}/skier/skier-01-pushoff-${s}.webp`, w: 611, h: 640, alt: "Skier ready to push off" },
  glide: { file: (s) => `${base}/skier/skier-02-glide-${s}.webp`, w: 640, h: 490, alt: "Skier gliding in a low tuck" },
  carve: { file: (s) => `${base}/skier/skier-03-carve-${s}.webp`, w: 640, h: 437, alt: "Skier carving a turn" },
  jump: { file: (s) => `${base}/skier/skier-04-jump-${s}.webp`, w: 521, h: 640, alt: "Skier mid-jump" },
  stop: { file: (s) => `${base}/skier/skier-05-stop-${s}.webp`, w: 640, h: 554, alt: "Skier stopping and waving" },
};

/**
 * Drop-in clip (push-off → tuck) as one transparent sprite sheet, made by
 * scripts/cutout-clip.py. Re-run the script after replacing the clip and paste
 * the numbers it prints here. anchorX/Y is the ski contact point of frame 0 and
 * skierH its height, both in sprite pixels.
 */
export const DROPIN = {
  src: `${base}/skier/dropin-sprite.webp`,
  frames: 18,
  cols: 6,
  cellW: 431,
  cellH: 371,
  anchorX: 193.9,
  anchorY: 361.2,
  skierH: 355.6,
};

/** Smaller copy of the drop-in sprite for phones (scale 0.4, same frames). */
export const DROPIN_SM = {
  src: `${base}/skier/dropin-sprite-sm.webp`,
  frames: 18,
  cols: 6,
  cellW: 246,
  cellH: 212,
  anchorX: 110.8,
  anchorY: 206.4,
  skierH: 203.2,
};
