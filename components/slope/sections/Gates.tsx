import { ArrowUpRight, Github } from "lucide-react";
import { site, showPlaceholders, type Project } from "@/content/site";
import Rich from "@/components/ui/Rich";
import GateVisual from "../GateVisual";
import Stop from "../Stop";

const isPlaceholder = (s: string) => s.trim().startsWith("[");

function Gate({ project, n, total }: { project: Project; n: number; total: number }) {
  const titleId = `gate-${n}-title`;
  const resultIsPlaceholder = isPlaceholder(project.result);
  const showResult = !resultIsPlaceholder || showPlaceholders;

  return (
    <Stop
      stop="gates"
      id={n === 1 ? "gates" : `gate-${n}`}
      marker={n === 1}
      side={n % 2 === 1 ? "right" : "left"}
      flag={`G${n}`}
      pose={n === total ? "jump" : "carve"}
      caption={`Slalom gate ${n} / ${total}`}
      labelledBy={titleId}
    >
      {n === 1 && (
        <header className="mb-12 border-b-[3px] border-[var(--ink)] pb-8">
          <h2 className="display text-[clamp(48px,6vw,88px)]">{site.gates.title}</h2>
          <p className="prose-ink mt-4 max-w-[52ch]">{site.gates.lead}</p>
        </header>
      )}

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] xl:items-start">
        <div>
          <p className="kicker">Gate {String(n).padStart(2, "0")}</p>
          <h3 id={titleId} className="display mt-2 text-[clamp(36px,4vw,60px)]">
            {project.title}
          </h3>
          <p className="mt-3 text-[1.15rem] font-semibold">{project.tagline}</p>

          <dl className="mt-8 space-y-6">
            <div>
              <dt className="kicker">Problem</dt>
              <dd className="prose-ink mt-1">{project.problem}</dd>
            </div>
            <div>
              <dt className="kicker">What I built</dt>
              <dd className="prose-ink mt-1">
                <Rich text={project.built} />
              </dd>
            </div>
            {showResult && (
              <div className={resultIsPlaceholder ? "placeholder" : undefined}>
                <dt className="kicker">Result</dt>
                <dd className="mt-1 font-semibold">{project.result}</dd>
              </div>
            )}
          </dl>

          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tech stack">
            {project.stack.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>

          {(project.links.github || project.links.live || project.links.caseStudy) && (
            <div className="mt-8 flex flex-wrap gap-4">
              {project.links.live && (
                <a href={project.links.live} target="_blank" rel="noreferrer" className="ink-btn ink-btn--accent">
                  Live demo <ArrowUpRight aria-hidden="true" size={18} strokeWidth={2.5} />
                </a>
              )}
              {project.links.github && (
                <a href={project.links.github} target="_blank" rel="noreferrer" className="ink-btn ink-btn--plain">
                  <Github aria-hidden="true" size={18} strokeWidth={2.2} /> Code
                  <span className="sr-only"> for {project.title} on GitHub</span>
                </a>
              )}
            </div>
          )}
        </div>

        <GateVisual visual={project.visual} />
      </div>
    </Stop>
  );
}

/** Stop 03, Slalom gates: one gate per project. */
export default function Gates() {
  const total = site.projects.length;
  return (
    <>
      {site.projects.map((p, i) => (
        <Gate key={p.slug} project={p} n={i + 1} total={total} />
      ))}
    </>
  );
}
