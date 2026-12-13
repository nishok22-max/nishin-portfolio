import { POSES } from "@/lib/slope/assets";
import SummitDropIn from "./SummitDropIn";

/** The ski line drawn down from the summit; the phone drop-in rides along it. */
const SKI_LINE = "M403,156 C372,290 250,330 300,450 S470,600 390,800";

/** Manga "focus lines" radiating from the skier, built once at render. */
function focusLines(cx: number, cy: number, count: number) {
  const lines: string[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic jitter so server and client render the same SVG.
    const a = (i / count) * Math.PI * 2 + ((i * 37) % 11) * 0.004;
    const r1 = 150 + ((i * 53) % 90);
    const r2 = 620;
    lines.push(
      `M${(cx + Math.cos(a) * r1).toFixed(1)},${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)},${(cy + Math.sin(a) * r2).toFixed(1)}`,
    );
  }
  return lines.join("");
}

/** Still summit scene: ink mountain, screentone shading, summit flag, skier. Decorative only. */
export default function SummitScene({ className }: { className?: string }) {
  const SKIER = { x: 403, y: 150 };
  const SKIER_H = 200;

  return (
    <svg viewBox="0 -170 800 970" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="tone-light" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r="1.3" fill="var(--ice)" />
        </pattern>
        <pattern id="tone-dense" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="3.5" cy="3.5" r="2" fill="var(--ice-deep)" />
        </pattern>
        <clipPath id="frame">
          <rect y="-170" width="800" height="970" />
        </clipPath>
      </defs>

      <g clipPath="url(#frame)">
        {/* Focus lines behind everything */}
        <path d={focusLines(SKIER.x, SKIER.y - SKIER_H / 2, 90)} stroke="var(--ink)" strokeWidth="1.2" opacity="0.16" />

        {/* Distant range, light tone */}
        <path
          d="M0,470 L90,380 L140,410 L210,330 L260,370 L300,345 L300,800 L0,800Z"
          fill="url(#tone-light)"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M560,800 L600,390 L650,330 L700,370 L760,300 L800,330 L800,800Z"
          fill="url(#tone-light)"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Main peak */}
        <path
          d="M350,150 L452,150 L470,215 L480,205 L540,300 L575,290 L690,450 L800,520 L800,800 L0,800 L0,600 L120,470 L210,390 L280,290 L330,250 L360,200Z"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Shadow face in dense screentone */}
        <path d="M452,150 L470,215 L480,205 L540,300 L575,290 L690,450 L800,520 L800,800 L560,800 L470,520 L430,330 L438,150Z" fill="url(#tone-dense)" opacity="0.85" />
        <path d="M438,150 L430,330 L470,520 L560,800" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />

        {/* Ice cracks and ridge strokes */}
        <g fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round">
          <path d="M330,250 L350,300 L340,345" />
          <path d="M280,290 L300,360" />
          <path d="M210,390 L245,430 L240,480" />
          <path d="M120,470 L170,520" />
          <path d="M540,300 L520,360" />
          <path d="M690,450 L650,500 L660,560" />
        </g>

        {/* Ski line foreshadowing the descent */}
        <path
          d={SKI_LINE}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />

        {/* Summit flag: stop 01 */}
        <g transform="translate(542 238)">
          <line x1="0" y1="0" x2="0" y2="62" stroke="var(--ink)" strokeWidth="3" />
          <path d="M0,2 L40,12 L0,24Z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
          <text x="6" y="16.5" fontSize="10" fontFamily="var(--font-geist-mono), monospace" fill="var(--ink)">01</text>
        </g>

        {/* Skier: pose 01, skis resting on the summit ledge */}
        <image
          href={POSES.pushoff.file(640)}
          x={SKIER.x - (POSES.pushoff.w / POSES.pushoff.h) * SKIER_H * 0.5}
          y={SKIER.y - SKIER_H + 4}
          width={(POSES.pushoff.w / POSES.pushoff.h) * SKIER_H}
          height={SKIER_H}
          data-skier=""
        />
        <SummitDropIn anchor={{ x: SKIER.x, y: SKIER.y + 4 }} height={SKIER_H} path={SKI_LINE} />
      </g>
    </svg>
  );
}
