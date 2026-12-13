import { ArrowDownRight, Github } from "lucide-react";
import { site } from "@/content/site";
import SummitScene from "./SummitScene";

/** Stop 01, Summit: name, role, one-line pitch and CTAs, readable without any JS. */
export default function HeroPanel() {
  const { summit, stops } = site;
  const stop = stops[0];

  return (
    <section
      id={stop.id}
      data-stop={stop.id}
      aria-labelledby="summit-title"
      className="stop panel relative z-10 mx-auto min-h-[calc(100svh-32px)] overflow-hidden max-lg:min-h-0"
    >
      <div className="grid min-h-[inherit] grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="relative z-10 flex flex-col justify-between gap-12 p-[clamp(24px,4vw,64px)]">
          <p className="caption stop-stamp self-start">
            <b>Stop {stop.index} / 0{stops.length}</b> {stop.name}
          </p>

          <div>
            <p className="mb-5 font-mono text-sm uppercase tracking-[0.14em] text-[var(--ink-soft)]">{summit.role}</p>
            <h1 id="summit-title" className="display text-[clamp(64px,22vw,150px)] lg:text-[clamp(72px,calc(15.2vw-30px),188px)]">
              {site.name}
            </h1>
            <p className="mt-7 max-w-[17ch] text-[clamp(28px,3.2vw,46px)] font-semibold leading-[1.05] tracking-tight">
              {summit.pitch}
            </p>
            <p className="mt-6 max-w-[46ch] text-[var(--ink-soft)]">{summit.support}</p>
          </div>

          <div className="flex flex-wrap gap-5">
            <a href="#gates" className="ink-btn ink-btn--accent">
              {summit.ctaPrimary} <ArrowDownRight aria-hidden="true" size={18} strokeWidth={2.5} />
            </a>
            <a href={site.links.github} className="ink-btn ink-btn--plain" target="_blank" rel="noreferrer">
              <Github aria-hidden="true" size={18} strokeWidth={2.2} /> {summit.ctaSecondary}
            </a>
          </div>
        </div>

        <div className="relative aspect-[800/880] border-t-[3px] border-[var(--ink)] lg:aspect-auto lg:min-h-[420px] lg:border-l-[3px] lg:border-t-0">
          <SummitScene className="absolute inset-0 h-full w-full" />
          <p className="caption absolute bottom-10 left-6 lg:left-auto lg:right-6">Drop in ↓</p>
        </div>
      </div>
    </section>
  );
}
