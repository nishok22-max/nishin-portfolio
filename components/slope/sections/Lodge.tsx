import { existsSync } from "node:fs";
import { join } from "node:path";
import { FileText, Github, Mail } from "lucide-react";
import { site } from "@/content/site";
import Stop from "../Stop";
import { BackToTop, CopyEmail, LocalTime } from "../LodgeActions";

// Only link the resume once public/resume.pdf actually exists (checked at build time).
const hasResume = existsSync(join(process.cwd(), "public", "resume.pdf"));

/** Stop 06, Lodge: the end of the run. */
export default function Lodge() {
  const { lodge } = site;
  return (
    <Stop stop="lodge" side="left" flag="06" pose="stop" lodge labelledBy="lodge-title">
      <h2 id="lodge-title" className="display text-[clamp(56px,8vw,128px)]">
        {lodge.title}
      </h2>
      <p className="prose-ink mt-6 max-w-[48ch] text-[1.1rem]">{lodge.body}</p>

      <p className="mt-10 break-all font-mono text-[clamp(18px,2.2vw,28px)]">
        <a href={`mailto:${site.email}`} className="underline decoration-[var(--accent)] decoration-4 underline-offset-8">
          {site.email}
        </a>
      </p>

      <div className="mt-8 flex flex-wrap gap-5">
        <CopyEmail />
        <a href={`mailto:${site.email}`} className="ink-btn ink-btn--plain">
          <Mail aria-hidden="true" size={18} strokeWidth={2.2} /> Email me
        </a>
        <a href={site.links.github} target="_blank" rel="noreferrer" className="ink-btn ink-btn--plain">
          <Github aria-hidden="true" size={18} strokeWidth={2.2} /> GitHub
        </a>
        {hasResume && (
          <a href={site.links.resume} target="_blank" rel="noreferrer" className="ink-btn ink-btn--plain">
            <FileText aria-hidden="true" size={18} strokeWidth={2.2} /> Resume
          </a>
        )}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-[var(--ink)] pt-6 font-mono text-sm">
        <LocalTime />
        <BackToTop />
      </div>
    </Stop>
  );
}
