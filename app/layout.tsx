import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/instrument-sans/index.css";
import "./globals.css";
import "./motion.css";
import { person } from "@/lib/content";

const title = `${person.name}: LLM Engineer and Generative AI Developer`;
const description =
  "Multi-agent pipelines, RAG and document intelligence, computer vision and full-stack AI engineering. Projects with live demos and source code.";

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: person.name }],
  openGraph: { title, description, type: "website" },
};
export const viewport: Viewport = { themeColor: "#f3f4f8" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: "LLM Engineer and Generative AI Developer",
  email: `mailto:${person.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  alumniOf: "RV University",
  sameAs: [person.github, person.linkedin],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
