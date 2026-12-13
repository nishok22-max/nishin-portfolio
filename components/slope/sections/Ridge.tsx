import { site } from "@/content/site";
import Rich from "@/components/ui/Rich";
import Stop from "../Stop";

/** Stop 02, Ridge: who I am, in two paragraphs and one speech bubble. */
export default function Ridge() {
  const { ridge } = site;
  return (
    <Stop stop="ridge" side="left" flag="02" pose="glide" labelledBy="ridge-title">
      <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] md:items-start">
        <div>
          <h2 id="ridge-title" className="display text-[clamp(48px,6vw,88px)]">
            {ridge.title}
          </h2>
          <div className="prose-ink mt-7 space-y-5">
            {ridge.paragraphs.map((p, i) => (
              <p key={i}>
                <Rich text={p} />
              </p>
            ))}
          </div>

          <figure className="bubble mt-10 max-w-[44ch]">
            <blockquote>
              <p className="text-[1.05rem]">
                {ridge.bubble.before} <span className="text-[var(--ink-soft)] line-through decoration-2">{ridge.bubble.rough}</span>{" "}
                and <strong className="bg-[var(--ice)]/50 px-1">{ridge.bubble.clean}</strong>
              </p>
              <p className="prose-ink mt-3 text-[0.95rem]">{ridge.bubble.after}</p>
            </blockquote>
          </figure>
        </div>

        {ridge.portrait && (
          <div className="relative mx-auto w-full max-w-[320px]">
            <div className="tone absolute -right-3 -bottom-3 h-full w-full border-[3px] border-[var(--ink)]" aria-hidden="true" />
            <img
              src={ridge.portrait}
              alt={ridge.portraitAlt}
              width={461}
              height={1024}
              loading="lazy"
              decoding="async"
              className="relative aspect-[4/5] w-full border-[3px] border-[var(--ink)] object-cover object-top grayscale contrast-125"
            />
          </div>
        )}
      </div>
    </Stop>
  );
}
