import { site, type StackGroupKey } from "@/content/site";
import Stop from "../Stop";

/** Stop 04, Glacier: capabilities, the stack, and how I take a run. */
export default function Glacier() {
  const { glacier, stack } = site;
  return (
    <Stop stop="glacier" side="left" flag="04" pose="glide" labelledBy="glacier-title">
      <h2 id="glacier-title" className="display text-[clamp(48px,6vw,88px)]">
        {glacier.title}
      </h2>
      <p className="prose-ink mt-4">{glacier.lead}</p>

      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {glacier.capabilities.map((c, i) => (
          <li key={c.title} className="border-[2.5px] border-[var(--ink)] bg-[var(--paper)] p-6">
            <p className="kicker">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-2 text-[1.25rem] font-bold">{c.title}</h3>
            <p className="prose-ink mt-2 text-[0.95rem]">{c.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {(Object.keys(stack) as StackGroupKey[]).map((key) => (
          <div key={key}>
            <h3 className="kicker">{stack[key].label}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {stack[key].items.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <h3 className="kicker">{glacier.approachTitle}</h3>
        <ol className="mt-4 grid gap-0 border-[2.5px] border-[var(--ink)] sm:grid-cols-5">
          {glacier.approach.map((step, i) => (
            <li
              key={step.title}
              className="border-b-[2px] border-[var(--ink)] p-4 last:border-b-0 sm:border-r-[2px] sm:border-b-0 sm:last:border-r-0"
            >
              <p className="font-mono text-xs text-[var(--ink-soft)]">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-1 font-bold">{step.title}</p>
              <p className="prose-ink mt-1 text-[0.85rem] leading-snug">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Stop>
  );
}
