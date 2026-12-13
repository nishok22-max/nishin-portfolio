import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = site.meta.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

async function loadInter(text: string) {
  // Fetch only the glyphs we need from Google Fonts (Inter 800).
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Inter:wght@800&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!url) return null;
  return fetch(url).then((r) => r.arrayBuffer());
}

export default async function OpengraphImage() {
  const word = site.name.toUpperCase();
  const font = await loadInter(word).catch(() => null);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F5F7F9",
          backgroundImage: "radial-gradient(circle, #8FB6D6 1.4px, transparent 1.7px)",
          backgroundSize: "24px 24px",
          padding: 56,
          color: "#3A4552",
          fontSize: 20,
          letterSpacing: 2,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>[00] — INDEX</span>
          <span>x: 42 y: 67</span>
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: font ? "Inter" : undefined,
            fontWeight: 800,
            fontSize: 250,
            letterSpacing: -10,
            lineHeight: 1,
            color: "#0D1117",
            justifyContent: "center",
          }}
        >
          {word}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>AI & SOFTWARE ENGINEER — CSE (AIML)</span>
          <span style={{ display: "flex", alignItems: "center", color: "#F0892E" }}>
            <span style={{ width: 10, height: 10, borderRadius: 10, background: "#F0892E", marginRight: 12 }} />
            {site.available ? "AVAILABLE" : "PORTFOLIO"}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: "Inter", data: font, weight: 800, style: "normal" }] : undefined,
    },
  );
}
