"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";
import type { ProjectVisual } from "@/content/site";
import type { VisualProps } from "@/components/work/visuals/types";

const Fallback = () => <div className="h-full w-full" aria-hidden="true" />;
const visuals: Record<ProjectVisual, ComponentType<VisualProps>> = {
  thinksync: dynamic(() => import("@/components/work/visuals/ThinkSyncVisual"), { ssr: false, loading: Fallback }),
  finax: dynamic(() => import("@/components/work/visuals/FinaxVisual"), { ssr: false, loading: Fallback }),
  lexiq: dynamic(() => import("@/components/work/visuals/LexiqVisual"), { ssr: false, loading: Fallback }),
};

/** Project visual in a dark screen; it loads near the viewport and only animates while visible. */
export default function GateVisual({ visual }: { visual: ProjectVisual }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const loadObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    const playObs = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.35 });
    loadObs.observe(el);
    playObs.observe(el);
    return () => {
      loadObs.disconnect();
      playObs.disconnect();
    };
  }, []);

  const Visual = visuals[visual];
  return (
    <div ref={ref} className="screen" aria-hidden="true">
      {near && <Visual active={active} />}
    </div>
  );
}
