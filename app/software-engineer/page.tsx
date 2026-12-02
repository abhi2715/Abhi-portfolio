import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";
import { person } from "@/lib/content";
import { softwareEngineer } from "@/lib/variants";

const title = `${person.name}: Software Engineer`;
const description = "Full-stack software engineering with production experience and AI features: APIs, interfaces, databases, agents and retrieval.";

// A tailored version to share in applications, kept out of search results.
export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" }, robots: { index: false } };

export default function Page() {
  return <Portfolio v={softwareEngineer} />;
}
