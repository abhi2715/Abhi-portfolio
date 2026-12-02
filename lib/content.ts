// Single source of truth for every claim on the site.
// Sources: the 2026 résumé, checked against the public repositories on 2026-12-03.
// Where the two differed, the repository wins. Do not add numbers without a source.

export const person = {
  name: "Abhishek K S",
  location: "Bengaluru, India",
  email: "abhishekks27105@gmail.com",
  github: "https://github.com/abhi2715",
  linkedin: "https://www.linkedin.com/in/abhishek-kalur-sudhier",
  resume: "/Abhishek-K-S-Resume.pdf",
};

export type Formation =
  | "core" | "debate" | "lexiscan" | "nexus" | "hrms"
  | "vision" | "fingerprint" | "matrix" | "graph" | "converge";

export type Project = {
  id: string;
  formation: Formation;
  name: string;
  kind: string;
  when: string;
  summary: string;
  points: string[];
  figures?: { value: string; label: string }[];
  note?: string;
  stack: string[];
  repo: string;
  live?: string;
  shot?: { src: string; alt: string };
  structure: string; // text description of what the 3D formation shows
};

export const projects: Project[] = [
  {
    id: "lexiscan",
    formation: "lexiscan",
    name: "LexiScan",
    kind: "Multi-agent contract review with a human in the loop",
    when: "Aug – Nov 2026",
    summary:
      "Reviews a contract from your side of the deal, checks it against your playbook, and pauses for your judgement before anything is final. The AI drafts, you decide.",
    points: [
      "Two LangGraph state machines, one for review and one for Q&A, both checkpointed to SQLite so a paused run can resume days later.",
      "Quotes are verified against the source text without a model: exact match, then fuzzy. Unverified quotes always go to a human.",
      "BM25 clause retrieval with legal-synonym expansion. If a model call fails or there is no API key, deterministic heuristics keep the workflow running.",
      "Dismissals and edited redlines become reviewer preferences that shape later drafts.",
    ],
    stack: ["Python", "FastAPI", "LangGraph", "Groq API", "BM25", "React", "TypeScript", "SQLite"],
    repo: "https://github.com/abhi2715/Legal-AI-agent",
    live: "https://legal-ai-agent-ochre.vercel.app/",
    shot: { src: "/shots/lexiscan.jpg", alt: "LexiScan home page, showing a high-risk indemnity finding with Accept, Edit and Dismiss buttons" },
    structure: "The contract review graph. Clause analysis and obligation extraction run in parallel, and two nodes stop for a human.",
  },
  {
    id: "debate-cascade",
    formation: "debate",
    name: "Debate Cascade",
    kind: "Three LLM agents that argue before they answer",
    when: "Apr – Nov 2026",
    summary:
      "One agent proposes, a second attacks the proposal, a third weighs both and delivers the verdict. Live data is pulled in before the argument starts.",
    points: [
      "Agent Alpha writes the hypothesis, Agent Victor critiques it adversarially, Agent Tango synthesises the final answer.",
      "An intent classifier routes each question and grounds it with live context from Binance, Finnhub, GNews, NASA, Open-Meteo and Wikipedia.",
      "The interface shows the debate agent by agent, so you can read how the verdict was reached.",
      "Model fallback chain on Groq, so one rate-limited model does not end the debate.",
    ],
    stack: ["Node.js", "Express", "React", "Vite", "Groq API", "Multi-agent orchestration"],
    repo: "https://github.com/abhi2715/debate_cascade",
    live: "https://debate-cascade-e3fx.onrender.com",
    structure: "Live sources feed Alpha. Alpha's claim passes to Victor, and both arrive at Tango.",
  },
  {
    id: "nexusrag",
    formation: "nexus",
    name: "NexusRAG",
    kind: "Document Q&A where every answer shows its source",
    when: "Mar – Nov 2026",
    summary:
      "Drop in documents, ask questions, and get streaming answers with citations that open the exact passage. Parsing and retrieval run in your browser.",
    points: [
      "Sentence-aware chunking that keeps PDF page numbers, so a citation can say which page.",
      "BM25 with stemming, phrase boosting and conversational query expansion, so follow-up questions still find the right passage.",
      "CSV columns are aggregated in code before the model sees them, so totals are computed and not guessed.",
      "Persistent document library in IndexedDB, multi-session history, and a command palette.",
    ],
    figures: [
      { value: "1,000 / 180", label: "characters per chunk, and overlap" },
      { value: "50 MB", label: "maximum size per file" },
    ],
    stack: ["React 18", "Groq API", "BM25", "NLP chunking", "IndexedDB", "Vercel"],
    repo: "https://github.com/abhi2715/NexusRAG",
    live: "https://nexus-rag-blush.vercel.app/",
    shot: { src: "/shots/nexus.jpg", alt: "NexusRAG start screen with a document drop area and the steps Upload, Retrieve and Cite" },
    structure: "Pages of chunks. A query reaches in and pulls out the few passages that match.",
  },
  {
    id: "hr-copilot",
    formation: "hrms",
    name: "Enterprise HRMS",
    kind: "A full HR platform with an agentic copilot inside",
    when: "Aug 2026",
    summary:
      "A role-based HR system for attendance, leave, payroll, tasks and audit logging, with a copilot that answers plain-language questions by calling tools.",
    points: [
      "HR Copilot built on LangGraph's ReAct agent with GPT-4o-mini and tools that read only the signed-in user's tasks and profile.",
      "REST APIs in a controller, service and model layering, with JWT authentication, role-based access control and Zod validation.",
    ],
    figures: [
      { value: "9", label: "core HR modules" },
      { value: "4", label: "user roles" },
    ],
    stack: ["TypeScript", "React 19", "Node.js", "Express", "MongoDB", "LangChain", "LangGraph", "GPT-4o-mini"],
    repo: "https://github.com/abhi2715/HRMS-Final",
    live: "https://hrms-final-silk.vercel.app/",
    structure: "A reasoning loop at the centre calls two scoped tools, with the platform's modules around it.",
  },
  {
    id: "conversation-coach",
    formation: "vision",
    name: "Conversation Coach",
    kind: "Real-time expression recognition that suggests what to say",
    when: "Jul – Sep 2025, RV University AI/ML Research Centre",
    summary:
      "A facial expression model I trained, turned into a live coach: it reads the other person's expression and speech, then suggests a reply and a tone.",
    points: [
      "Owned the pipeline from preprocessing and class imbalance to training, tuning and evaluation, over seven emotion classes.",
      "Fine-tuned an ImageNet-pretrained ResNet-18 on FER+. YuNet finds and aligns each face before classification.",
      "Moved inference to ONNX Runtime, taking the deployment bundle from over 5 GB to under 500 MB.",
      "The same classifier drives a mood-based food and drink recommendation prototype.",
    ],
    figures: [
      { value: "85.1%", label: "accuracy, FER+ PrivateTest (3,519 images)" },
      { value: "~23 ms", label: "per frame on an Apple GPU" },
    ],
    note: "Expression is not emotion. The model reads facial movement, so its output is a hint. The first Keras CNN scored 64.3% on FER-2013, a different and noisier test set than FER+.",
    stack: ["PyTorch", "TensorFlow / Keras", "OpenCV", "ONNX Runtime", "FastAPI", "Groq API"],
    repo: "https://github.com/abhi2715/Conversation-coach",
    live: "https://conversation-coach-inky.vercel.app",
    shot: { src: "/shots/coach.jpg", alt: "Conversation Coach interface with camera controls, conversation settings and suggested lines" },
    structure: "An input frame narrows through layers of features down to seven output classes.",
  },
  {
    id: "fingerprint",
    formation: "fingerprint",
    name: "Blood group from fingerprints",
    kind: "An exploratory CNN study",
    when: "Apr 2025",
    summary:
      "Can a convolutional network find blood group signal in fingerprint ridges? A study with a custom five-block CNN, from preprocessing to a live inference endpoint.",
    points: [
      "6,000 images across eight blood group classes, split 70 / 15 / 15.",
      "Noise reduction, rotation normalisation and pixel scaling, with dropout, resampling and augmentation for generalisation.",
    ],
    note: "A research exercise, not a medical test. No accuracy is quoted here: classes were balanced by repeating images before the train and test split, so copies can reach the test set and inflate the score.",
    stack: ["Python", "TensorFlow / Keras", "OpenCV", "scikit-learn", "NumPy", "Flask"],
    repo: "https://github.com/abhi2715/Fingerprint-based-Blood-group-detection",
    structure: "Ridge lines of an abstract whorl.",
  },
];

export const moreWork = [
  { name: "ResumeIQ", text: "Résumé-to-job matching with sentence embeddings, skill-gap analysis and LLM advice.", repo: "https://github.com/abhi2715/resume-matchmaking" },
  { name: "Healthcare intake and triage", text: "Multi-agent intake flow with n8n and deterministic safety rules, on synthetic data.", repo: "https://github.com/abhi2715/n8n-healthcare" },
  { name: "AI data analytics chatbot", text: "Questions in plain English answered by SQL that runs in the browser.", repo: "https://github.com/abhi2715/business-analyst" },
  { name: "AgriRoute", text: "Crop price forecasting and sell-decision optimisation for farmers.", repo: "https://github.com/abhi2715/farmer-price-assistant" },
];

export const capabilities = [
  {
    name: "Agents and orchestration",
    items: ["Agentic AI", "Multi-agent systems", "LangGraph", "LangChain", "ReAct tool use", "Human-in-the-loop", "Prompt engineering"],
    proof: ["lexiscan", "debate-cascade", "hr-copilot"],
  },
  {
    name: "Retrieval and grounding",
    items: ["RAG", "BM25 retrieval", "Chunking", "Query expansion", "Citations", "Live-data grounding"],
    proof: ["nexusrag", "lexiscan", "debate-cascade"],
  },
  {
    name: "Models and APIs",
    items: ["Large language models", "Generative AI", "OpenAI API", "GPT-4o-mini", "Groq API", "Llama 3.3 70B"],
    proof: ["nexusrag", "hr-copilot", "debate-cascade"],
  },
  {
    name: "Machine learning and vision",
    items: ["PyTorch", "TensorFlow / Keras", "scikit-learn", "OpenCV", "CNNs", "Transfer learning", "NLP", "NumPy", "Pandas"],
    proof: ["conversation-coach", "fingerprint"],
  },
  {
    name: "Engineering and delivery",
    items: ["Python", "TypeScript", "JavaScript", "FastAPI", "Flask", "Node.js", "Express", "React", "Next.js", "REST APIs", "MongoDB", "PostgreSQL", "SQLite", "GitHub Actions", "Docker (basic)", "Vercel", "Render"],
    proof: ["hr-copilot", "lexiscan"],
  },
];

// Listed on the résumé; no public project demonstrates these yet, so no proof links.
export const alsoWorkingWith = ["GraphRAG", "Model Context Protocol (MCP) servers"];

export const experience = [
  {
    role: "Full Stack Web Developer",
    org: "Paripakv Foundation",
    when: "May – Nov 2026",
    link: "https://www.paripakvfoundation.com/",
    points: [
      "Led end-to-end development of the NGO's production web application with Next.js 16 and React 19, restructuring the frontend for faster page loads.",
      "Built a CMS and admin dashboard so non-technical staff can manage blogs, testimonials and content without touching the database.",
      "Added NextAuth with role-based admin routes and bcrypt, and automated image optimisation with Cloudinary and Sharp.",
      "Managed the LinkedIn content strategy, contributing to a 20% increase in engagement.",
    ],
  },
  {
    role: "AI/ML Research Centre Assistant",
    org: "RV University",
    when: "Jul – Sep 2025",
    link: "https://github.com/abhi2715/Face-Expressions-Recognition",
    points: [
      "Built a real-time facial expression recognition system and extended it into Conversation Coach.",
      "The repository includes the training scripts, measured results and a co-authored paper write-up.",
    ],
  },
];

export const education = [
  { school: "RV University, Bengaluru", detail: "B.Tech (Hons.) Computer Science and Engineering. AI/ML major, Fintech minor. CGPA 7.92.", when: "2023 – 2027" },
  { school: "KLE Society's School, Bengaluru", detail: "Class X (CBSE), 92.4%.", when: "2021" },
];
