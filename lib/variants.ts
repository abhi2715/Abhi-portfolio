// One set of facts, two orderings. A variant changes emphasis and wording, never the claims.
export type Variant = {
  titles: string[];
  intro: string;
  projectOrder: string[] | null; // null keeps the default order
  capabilityOrder: string[] | null;
  experienceFirst: boolean;
  careerTools: boolean;
};

export const main: Variant = {
  titles: ["LLM Engineer", "Generative AI Developer", "AI Systems Builder"],
  intro: "I train machine learning models and build LLM systems around them: agents that argue, retrieval that cites its sources, workflows that stop and ask you.",
  projectOrder: null,
  capabilityOrder: null,
  experienceFirst: false,
  careerTools: false,
};

export const softwareEngineer: Variant = {
  titles: ["Software Engineer", "Full-Stack Developer", "AI Systems Builder"],
  intro: "I build software end to end: interfaces, APIs, databases and the AI features inside them, from a production NGO website to multi-agent applications.",
  projectOrder: ["hr-copilot", "lexiscan", "nexusrag", "debate-cascade", "conversation-coach", "fingerprint"],
  capabilityOrder: ["Engineering and delivery", "Agents and orchestration", "Retrieval and grounding", "Models and APIs", "Machine learning and vision"],
  experienceFirst: true,
  careerTools: true,
};

export function ordered<T>(items: T[], key: (item: T) => string, order: string[] | null): T[] {
  return order ? [...items].sort((a, b) => order.indexOf(key(a)) - order.indexOf(key(b))) : items;
}
