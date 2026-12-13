import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import "@/styles/slope.css";
import { display, mono, sans } from "@/lib/fonts";
import { site } from "@/content/site";
import { LenisProvider } from "@/lib/lenis";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.meta.title,
  description: site.meta.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  keywords: ["Nishok", "AI engineer", "machine learning", "RAG", "full-stack", "portfolio", "CSE AIML"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: site.meta.title,
    description: site.meta.description,
    siteName: site.name,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.meta.title,
    description: site.meta.description,
    creator: `@${site.handle}`,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F5F7F9",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

/* Runs before paint: flags that JS is on and whether motion is allowed. */
const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="slope" suppressHydrationWarning>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
