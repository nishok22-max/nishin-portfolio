"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { site } from "@/content/site";
import { scrollToTarget, useLenis } from "@/lib/lenis";

/** Copies the email address and confirms it to screen readers too. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <button type="button" onClick={copy} className="ink-btn ink-btn--accent">
      {copied ? <Check aria-hidden="true" size={18} strokeWidth={2.5} /> : <Copy aria-hidden="true" size={18} strokeWidth={2.2} />}
      {copied ? site.lodge.copied : site.lodge.copyHint}
      <span className="sr-only" aria-live="polite">
        {copied ? `${site.email} copied to clipboard` : ""}
      </span>
    </button>
  );
}

/** Live local time; renders nothing on the server so it never mismatches. */
export function LocalTime() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: site.timezone,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span>
      {site.lodge.timeLabel} {now ?? "--:--"} {site.timezoneLabel}
    </span>
  );
}

export function BackToTop() {
  const lenis = useLenis();
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(lenis, "summit", 0)}
      className="font-mono text-sm uppercase tracking-[0.1em] underline decoration-2 underline-offset-4"
    >
      ↑ {site.lodge.backToTop}
    </button>
  );
}
