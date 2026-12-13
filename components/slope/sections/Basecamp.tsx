import { site, showPlaceholders } from "@/content/site";
import Stop from "../Stop";

/**
 * Stop 05, Base camp: verifiable proof. Placeholder items only render in
 * development, so the live site never shows invented facts or quotes.
 */
export default function Basecamp() {
  const { basecamp } = site;
  const facts = basecamp.facts.filter((f) => !f.placeholder || showPlaceholders);
  const quotes = basecamp.quotes.filter((q) => !q.placeholder || showPlaceholders);
  if (facts.length === 0 && quotes.length === 0) return null;

  return (
    <Stop stop="basecamp" side="right" flag="05" pose="carve" labelledBy="basecamp-title">
      <h2 id="basecamp-title" className="display text-[clamp(48px,6vw,88px)]">
        {basecamp.title}
      </h2>
      <p className="prose-ink mt-4">{basecamp.lead}</p>

      {facts.length > 0 && (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {facts.map((f) => (
            <li
              key={f.label}
              className={`border-[2.5px] border-[var(--ink)] bg-[var(--paper)] p-6 ${f.placeholder ? "placeholder" : ""}`}
            >
              <p className="display text-[64px] leading-none">{f.value}</p>
              <p className="mt-3 font-bold">{f.label}</p>
              <p className="prose-ink mt-1 text-[0.9rem]">{f.detail}</p>
            </li>
          ))}
        </ul>
      )}

      {quotes.length > 0 && (
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {quotes.map((q) => (
            <figure key={q.text} className={`bubble ${q.placeholder ? "placeholder" : ""}`}>
              <blockquote>
                <p>“{q.text}”</p>
              </blockquote>
              <figcaption className="mt-4 text-[0.9rem]">
                <strong>{q.name}</strong> <span className="prose-ink">· {q.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </Stop>
  );
}
