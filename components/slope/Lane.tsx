import { POSES, type PoseId } from "@/lib/slope/assets";

type Props = {
  label: string;
  /** Pose shown here when the live ride isn't running (reduced motion, low-power). */
  pose: PoseId;
  /** Which way the static skier faces: poses are drawn facing left. */
  faceRight?: boolean;
  /** Draw the lodge cabin at the bottom of the slope. */
  lodge?: boolean;
};

/**
 * The open slope beside a panel: a flag on a snow mound. The riding skier
 * stops at the flag base, marked with `data-flag`. Decorative only.
 */
export default function Lane({ label, pose, faceRight = false, lodge = false }: Props) {
  const p = POSES[pose];
  return (
    <div className="relative hidden min-h-[320px] lg:block" aria-hidden="true">
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
        {/* Snow mound with screentone shading */}
        <div className="relative mx-auto h-[150px] w-[82%]">
          <svg viewBox="0 0 300 150" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            <defs>
              <pattern id={`mound-${label}`} width="9" height="9" patternUnits="userSpaceOnUse">
                <circle cx="4.5" cy="4.5" r="1.3" fill="var(--ice)" />
              </pattern>
            </defs>
            <path d="M0,150 C40,96 90,60 150,58 C210,60 260,96 300,150Z" fill={`url(#mound-${label})`} />
            <path d="M0,150 C40,96 90,60 150,58 C210,60 260,96 300,150" fill="none" stroke="var(--ink)" strokeWidth="3" />
            <path d="M120,62 C140,80 160,82 186,66" fill="none" stroke="var(--ink)" strokeWidth="1.5" opacity="0.5" />
          </svg>

          {lodge && (
            <svg viewBox="0 0 120 100" className="absolute -top-[34px] right-[-10%] h-[100px] w-[120px]">
              <path d="M10,52 L60,12 L110,52" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
              <rect x="20" y="50" width="80" height="46" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />
              <rect x="50" y="66" width="20" height="30" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2.5" />
              <rect className="lodge-window" x="28" y="60" width="14" height="12" fill="var(--ice)" stroke="var(--ink)" strokeWidth="2" />
              <rect className="lodge-window" x="78" y="60" width="14" height="12" fill="var(--ice)" stroke="var(--ink)" strokeWidth="2" />
              <path d="M14,50 L60,14 L106,50" fill="none" stroke="var(--paper)" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
            </svg>
          )}

          {/* Flag: the skier's stopping point is its base */}
          <svg
            viewBox="0 0 60 80"
            className={`absolute h-[80px] w-[60px] -translate-x-[6px] ${lodge ? "left-[20%] top-[10px]" : "left-1/2 top-[-22px]"}`}
          >
            <line x1="6" y1="4" x2="6" y2="80" stroke="var(--ink)" strokeWidth="3" />
            {/* The cloth flutters when the skier arrives (see .flag-cloth in slope.css) */}
            <g className="flag-cloth">
              <path d="M6,6 L54,18 L6,30Z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
              <text x="12" y="22.5" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink)">
                {label}
              </text>
            </g>
          </svg>
          <span data-flag="" className={`absolute block h-0 w-0 ${lodge ? "left-[20%] top-[90px]" : "left-1/2 top-[58px]"}`} />

          {/* Static skier for reduced motion / low-power */}
          <img
            src={p.file(320)}
            alt=""
            width={p.w}
            height={p.h}
            loading="lazy"
            decoding="async"
            className="lane-skier absolute bottom-[86px] left-[22%] h-auto w-[38%] max-w-[170px]"
            style={faceRight ? { transform: "scaleX(-1)" } : undefined}
          />
        </div>
      </div>
    </div>
  );
}
