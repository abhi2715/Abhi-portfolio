// "Check me against your job": a transparent matcher, not a language model.
// Each skill is either backed by code in a public repository, or only listed on the résumé.
// Terms in `notYet` appear in many job descriptions and nothing here supports claiming them.

export type Evidence = { name: string; href: string };
export type Skill = { name: string; pattern: RegExp; evidence?: Evidence[]; how?: string };

const gh = (repo: string) => `https://github.com/abhi2715/${repo}`;
const lexi = { name: "LexiScan", href: "#lexiscan" };
const debate = { name: "Debate Cascade", href: "#debate-cascade" };
const nexus = { name: "NexusRAG", href: "#nexusrag" };
const hrms = { name: "Enterprise HRMS", href: "#hr-copilot" };
const coach = { name: "Conversation Coach", href: "#conversation-coach" };
const fp = { name: "Fingerprint study", href: "#fingerprint" };
const lab = { name: "ML experiments", href: "#ml" };
const resumeiq = { name: "ResumeIQ", href: gh("resume-matchmaking") };
const agri = { name: "AgriRoute", href: gh("farmer-price-assistant") };
const esrgan = { name: "Face super-resolution", href: gh("Fine-Tuned-Real-ESRGAN-for-Face-Image-Super-Resolution-Using-Paired-High-Low-Resolution-Datasets") };
const triage = { name: "Healthcare triage", href: gh("n8n-healthcare") };
const sql = { name: "Analytics chatbot", href: gh("business-analyst") };
const ngo = { name: "Paripakv Foundation", href: "#experience" };

export const skills: Skill[] = [
  { name: "Large language models", pattern: /\bllms?\b|large language model|generative ai|\bgen ?ai\b/i, evidence: [lexi, debate, nexus], how: "LLM products with live deployments." },
  { name: "Retrieval-augmented generation", pattern: /\brag\b|retrieval[- ]augmented|\bretrieval\b|document intelligence/i, evidence: [nexus, lexi], how: "Chunking, BM25 ranking and citations back to the source." },
  { name: "AI agents", pattern: /agentic|\bagents?\b|tool[- ]calling|function[- ]calling|\breact (agent|pattern)\b/i, evidence: [lexi, debate, hrms], how: "Multi-agent pipelines and a tool-using copilot." },
  { name: "LangGraph", pattern: /lang ?graph/i, evidence: [lexi, hrms], how: "Checkpointed state machines with human interrupts, and a ReAct agent." },
  { name: "LangChain", pattern: /lang ?chain/i, evidence: [hrms], how: "Model and tool layer of the HR Copilot." },
  { name: "Human-in-the-loop", pattern: /human[- ]in[- ]the[- ]loop|guardrails?|human review/i, evidence: [lexi], how: "Review gates that a policy cannot bypass for unverified quotes." },
  { name: "OpenAI API", pattern: /openai|\bgpt[- ]?[0-9o]/i, evidence: [hrms, resumeiq], how: "GPT-4o-mini agent and structured extraction." },
  { name: "Embeddings and semantic search", pattern: /embeddings?|semantic (search|similarity|matching)|sentence[- ]transformers/i, evidence: [resumeiq], how: "Sentence embeddings with cosine similarity." },
  { name: "Python", pattern: /\bpython\b/i, evidence: [lexi, coach, agri], how: "Backends and model training." },
  { name: "Machine learning", pattern: /machine learning|\bml\b|model (training|evaluation|development)/i, evidence: [lab, agri, coach], how: "Training, evaluation and error analysis." },
  { name: "Deep learning", pattern: /deep learning|neural net|\bcnns?\b|convolutional|transfer learning/i, evidence: [coach, esrgan, fp], how: "CNNs, transfer learning and fine-tuning." },
  { name: "PyTorch", pattern: /py ?torch/i, evidence: [coach], how: "ResNet-18 fine-tuned on FER+." },
  { name: "TensorFlow / Keras", pattern: /tensor ?flow|\bkeras\b/i, evidence: [fp, lab], how: "Custom CNNs." },
  { name: "scikit-learn", pattern: /scikit|sklearn/i, evidence: [fp], how: "Evaluation and resampling." },
  { name: "Computer vision", pattern: /computer vision|image (classification|processing|recognition)|opencv|face (detection|recognition)|super[- ]resolution/i, evidence: [coach, esrgan, fp], how: "Detection, alignment, classification and super-resolution." },
  { name: "Time-series forecasting", pattern: /forecast|time[- ]series|lightgbm|gradient boost|prophet/i, evidence: [agri], how: "LightGBM against Prophet and a seasonal baseline (synthetic data)." },
  { name: "ONNX and inference optimisation", pattern: /\bonnx\b|inference (optimi|latency)|model (deployment|serving|optimi)/i, evidence: [coach], how: "ONNX Runtime export with measured per-stage latency." },
  { name: "NLP", pattern: /\bnlp\b|natural language processing|text processing/i, evidence: [nexus, resumeiq], how: "Stemming, query expansion and skill extraction." },
  { name: "Text-to-SQL", pattern: /text[- ]to[- ]sql|\bsql\b/i, evidence: [sql, lexi], how: "Model-written SQL run in the browser; SQLite persistence." },
  { name: "FastAPI", pattern: /fast ?api/i, evidence: [lexi, coach], how: "Python APIs." },
  { name: "REST APIs", pattern: /\brest(ful)?\b|\bapis?\b|back[- ]?end/i, evidence: [hrms, lexi], how: "Layered APIs with authentication and validation." },
  { name: "Node.js", pattern: /node(\.js|js)\b|express(\.js)?\b/i, evidence: [hrms, debate], how: "Express services." },
  { name: "React / Next.js", pattern: /\breact(\.js|js)?\b(?! (agent|pattern))|next(\.js|js)\b|front[- ]?end/i, evidence: [ngo, nexus, lexi], how: "Production NGO site and project interfaces." },
  { name: "TypeScript / JavaScript", pattern: /typescript|javascript/i, evidence: [hrms, lexi], how: "Typed front and back ends." },
  { name: "MongoDB", pattern: /mongo/i, evidence: [hrms, ngo], how: "HR data and CMS content." },
  { name: "Workflow automation", pattern: /\bn8n\b|workflow automation/i, evidence: [triage], how: "n8n intake and triage flow." },
  { name: "Model Context Protocol", pattern: /\bmcp\b|model context protocol/i },
  { name: "GraphRAG", pattern: /graph ?rag/i },
  { name: "PostgreSQL", pattern: /postgres/i, evidence: [triage], how: "Relational schema for patient intake." },
  { name: "Docker", pattern: /docker|container/i, evidence: [lexi, agri], how: "Dockerfile and Compose setups. Basic level." },
  { name: "CI/CD", pattern: /ci\/?cd|github actions|continuous integration/i, evidence: [debate], how: "GitHub Actions workflow." },
];

export const notYet: Skill[] = [
  { name: "Kubernetes", pattern: /kubernetes|\bk8s\b/i },
  { name: "AWS", pattern: /\baws\b|sagemaker|bedrock/i },
  { name: "Azure", pattern: /\bazure\b/i },
  { name: "Google Cloud", pattern: /\bgcp\b|google cloud|vertex ai/i },
  { name: "LLM fine-tuning", pattern: /\blora\b|qlora|\brlhf\b|(fine[- ]?tun\w+ (of )?(llms?|language models?))|(llm fine[- ]?tun\w+)/i },
  { name: "Vector databases", pattern: /vector (db|database|store)|pinecone|weaviate|chroma|qdrant|milvus|faiss/i },
  { name: "Spark / big data", pattern: /\bspark\b|hadoop|databricks/i },
  { name: "Java", pattern: /\bjava\b/i },
  { name: "C++", pattern: /c\+\+/i },
  { name: "Go", pattern: /\bgolang\b/i },
  { name: "Rust", pattern: /\brust\b/i },
];

export function analyse(description: string) {
  const found = skills.filter((s) => s.pattern.test(description));
  return {
    proven: found.filter((s) => s.evidence),
    listed: found.filter((s) => !s.evidence),
    missing: notYet.filter((s) => s.pattern.test(description)),
  };
}

export const samples = [
  { label: "LLM engineer", text: "We need an LLM engineer to build RAG pipelines and AI agents with LangGraph in Python. FastAPI backend, vector databases, and experience with human-in-the-loop review. AWS is a plus." },
  { label: "ML engineer", text: "Machine learning engineer: train and evaluate deep learning models in PyTorch, handle time-series forecasting, optimise inference with ONNX, and ship with Docker and CI/CD. Kubernetes preferred." },
  { label: "Full-stack AI", text: "Full-stack AI developer: React and TypeScript front end, Node.js REST APIs, MongoDB, OpenAI API integration and prompt-driven agent features." },
];
