import { site } from "@/content/site";
import HeroPanel from "@/components/slope/HeroPanel";
import Ridge from "@/components/slope/sections/Ridge";
import Gates from "@/components/slope/sections/Gates";
import Glacier from "@/components/slope/sections/Glacier";
import Basecamp from "@/components/slope/sections/Basecamp";
import Lodge from "@/components/slope/sections/Lodge";
import StopRail from "@/components/slope/StopRail";
import SlopeMotion from "@/components/slope/SlopeMotion";
import SlopeBackdrop from "@/components/slope/SlopeBackdrop";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: `@${site.handle}`,
  jobTitle: site.role,
  url: site.url,
  description: site.meta.description,
  knowsAbout: ["Artificial Intelligence", "Machine Learning", "Retrieval-Augmented Generation", "Full-Stack Development", "Interactive UI"],
  sameAs: [site.links.github],
};

/** The slope, top to bottom: Summit → Ridge → Slalom gates → Glacier → Base camp → Lodge. */
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <SlopeBackdrop />
      <StopRail />
      <main id="main" tabIndex={-1} className="relative mx-auto max-w-[1400px] px-4 pb-24 pt-[88px] lg:pl-[132px] lg:pr-8 lg:pt-4">
        <HeroPanel />
        <Ridge />
        <Gates />
        <Glacier />
        <Basecamp />
        <Lodge />
        <SlopeMotion />
      </main>
    </>
  );
}
