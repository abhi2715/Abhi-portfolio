// How each system "runs" as its section is scrolled: the order particles light up,
// and a plain-language caption for each stage. Pure functions, tested in Node.
import type { Formation } from "./content";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** 0 lights first, 1 lights last. */
export function flowOrder(name: Formation, x: number, y: number): number {
  switch (name) {
    case "lexiscan": return clamp((2.55 - y) / 5.1); // top of the graph to the bottom
    case "debate": return clamp((2.6 - y) / 4.4); // sources, Alpha, Victor, Tango
    case "nexus": return clamp((2.5 - x) / 4.2); // the query reaches back into the pages
    case "hrms": return clamp(Math.hypot(x, y) / 2.6); // reasoning loop, tools, platform
    case "vision": return clamp((x + 2.2) / 4.4); // input to classes
    case "fingerprint": return clamp(Math.hypot(x, y / 1.18) / 2); // centre of the whorl outward
    default: return 0;
  }
}

export const steps: Partial<Record<Formation, string[]>> = {
  lexiscan: ["Clauses and obligations are analysed in parallel", "The playbook is checked and risk is scored", "Paused: you triage every finding", "Paused again: you approve the memo"],
  debate: ["Live sources are gathered", "Alpha proposes a hypothesis", "Victor attacks it", "Tango delivers the verdict"],
  nexus: ["A question arrives", "BM25 ranks the chunks", "The best passages are pulled out", "The answer cites each one"],
  hrms: ["The copilot reads the question", "It reasons about which tool it needs", "It calls a tool scoped to your data", "It answers inside the HR platform"],
  vision: ["A face is found and aligned", "ResNet-18 extracts features", "The features narrow", "One of seven expressions is chosen"],
  fingerprint: ["The image is cleaned and normalised", "Early layers pick up ridge edges", "Deeper layers combine patterns", "Eight classes are scored"],
};

/** Progress through a section, from its position in the window. */
export const progressOf = (top: number, height: number, viewport: number) =>
  clamp((viewport * 0.55 - top) / Math.max(1, height - viewport * 0.55));

export const stepAt = (progress: number, count: number) => Math.min(count - 1, Math.floor(progress * count));
