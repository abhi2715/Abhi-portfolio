// Each formation is the same set of particles arranged to describe a real system.
// Pure math with no rendering dependency, so it can be tested in Node.
import type { Formation } from "./content";
import { models } from "./ml-data.ts";

export type V3 = [number, number, number];
export type Shape = {
  positions: Float32Array; // count * 3
  heat: Float32Array; // 0 = ink, 0.5 = ultramarine, 1 = signal coral
  lines: Float32Array; // pairs of xyz
  labels: { text: string; at: V3; human?: boolean }[];
};

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Emit = (r: () => number, i: number) => { p: V3; h: number };
type Part = { weight: number; emit: Emit };

const ball = (c: V3, radius: number, h: number, shell = 0.55): Emit => (r) => {
  const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
  const d = radius * (r() < shell ? 1 : Math.cbrt(r()));
  return { p: [c[0] + s * Math.cos(a) * d, c[1] + u * d, c[2] + s * Math.sin(a) * d], h };
};

const stream = (a: V3, b: V3, spread: number, h: number): Emit => (r) => {
  const t = r();
  const j = () => (r() - 0.5) * spread;
  return { p: [a[0] + (b[0] - a[0]) * t + j(), a[1] + (b[1] - a[1]) * t + j(), a[2] + (b[2] - a[2]) * t + j()], h };
};

const plane = (c: V3, w: number, h: number, cols: number, rows: number, heat: number): Emit => (r) => {
  const x = Math.floor(r() * cols), y = Math.floor(r() * rows);
  const j = () => (r() - 0.5) * 0.035;
  return { p: [c[0] + j(), c[1] + (y / Math.max(1, rows - 1) - 0.5) * h + j(), c[2] + (x / Math.max(1, cols - 1) - 0.5) * w + j()], h: heat };
};

function fill(count: number, seed: number, parts: Part[]) {
  const r = rng(seed);
  const positions = new Float32Array(count * 3);
  const heat = new Float32Array(count);
  const total = parts.reduce((s, p) => s + p.weight, 0);
  let i = 0;
  parts.forEach((part, k) => {
    const n = k === parts.length - 1 ? count - i : Math.floor((count * part.weight) / total);
    for (let j = 0; j < n; j++, i++) {
      const { p, h } = part.emit(r, j);
      positions.set(p, i * 3);
      heat[i] = h;
    }
  });
  return { positions, heat };
}

const seg = (pairs: [V3, V3][]) => new Float32Array(pairs.flatMap(([a, b]) => [...a, ...b]));

function core(count: number): Shape {
  const shellCount = Math.floor(count * 0.56);
  const shell: Emit = (r, i) => {
    const y = 1 - (2 * (i + 0.5)) / shellCount;
    const s = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * Math.PI * (3 - Math.sqrt(5));
    const x = Math.cos(a) * s, z = Math.sin(a) * s;
    const fold = 1 + 0.2 * Math.sin(4 * x + 2 * y) * Math.sin(3.5 * y - 2 * z) + 0.1 * Math.sin(7 * z + 3 * x);
    const d = 1.75 * fold + (r() - 0.5) * 0.03;
    return { p: [x * d, y * d, z * d], h: fold > 1.1 ? 0.5 : 0.06 };
  };
  const ring = (radius: number, tiltX: number, tiltZ: number, h: number): Emit => (r) => {
    const a = r() * Math.PI * 2, d = radius + (r() - 0.5) * 0.035;
    const x = Math.cos(a) * d, z = Math.sin(a) * d, y = (r() - 0.5) * 0.025;
    const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX), z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
    return { p: [x * Math.cos(tiltZ) - y1 * Math.sin(tiltZ), x * Math.sin(tiltZ) + y1 * Math.cos(tiltZ), z1], h };
  };
  const filament: Emit = (r) => {
    const k = Math.floor(r() * 14);
    const y = 1 - (2 * (k + 0.5)) / 14, s = Math.sqrt(1 - y * y), a = k * 2.4;
    const t = 0.25 + r() * 0.75, bend = Math.sin(t * Math.PI) * 0.35;
    return { p: [Math.cos(a) * s * 1.7 * t + Math.sin(k) * bend, y * 1.7 * t + Math.cos(k * 2) * bend, Math.sin(a) * s * 1.7 * t], h: t < 0.55 ? 1 : 0.5 };
  };
  const { positions, heat } = fill(count, 1, [
    { weight: 56, emit: shell },
    { weight: 10, emit: ball([0, 0, 0], 0.5, 1, 0.45) },
    { weight: 10, emit: filament },
    { weight: 10, emit: ring(2.5, 0.28, -0.18, 0.5) },
    { weight: 7, emit: ring(2.75, 1.25, 0.55, 0.06) },
    { weight: 7, emit: ring(2.3, -0.9, -0.7, 0.5) },
  ]);
  return { positions, heat, lines: new Float32Array(), labels: [] };
}

function debate(count: number): Shape {
  const alpha: V3 = [-1.55, 1.15, 0], victor: V3 = [1.55, 0.35, 0.2], tango: V3 = [-0.1, -1.4, 0];
  const sources: V3[] = Array.from({ length: 6 }, (_, i) => [-2.6 + i * 0.52, 2.45 - Math.abs(i - 2.5) * 0.08, -0.4]);
  const { positions, heat } = fill(count, 2, [
    { weight: 18, emit: ball(alpha, 0.55, 0.5) },
    { weight: 18, emit: ball(victor, 0.55, 1) },
    { weight: 24, emit: ball(tango, 0.72, 0.08) },
    { weight: 10, emit: stream(alpha, victor, 0.12, 0.5) },
    { weight: 10, emit: stream(victor, tango, 0.12, 1) },
    { weight: 8, emit: stream(alpha, tango, 0.08, 0.5) },
    ...sources.map((s) => ({ weight: 2, emit: ball(s, 0.1, 0.08, 0.3) })),
  ]);
  return {
    positions, heat,
    lines: seg([[alpha, victor], [victor, tango], [alpha, tango], ...sources.map((s) => [s, alpha] as [V3, V3])]),
    labels: [
      { text: "6 live sources", at: [-1.3, 2.75, -0.4] },
      { text: "Alpha proposes", at: [alpha[0], alpha[1] - 0.8, 0] },
      { text: "Victor attacks", at: [victor[0], victor[1] - 0.8, 0] },
      { text: "Tango decides", at: [tango[0], tango[1] - 0.98, 0] },
    ],
  };
}

function lexiscan(count: number): Shape {
  // Mirrors server/app/graphs/review.py in the LexiScan repository.
  const n: Record<string, V3> = {
    prepare: [0, 2.35, 0], analyze: [-1.05, 1.5, 0], obligations: [1.25, 1.1, 0], playbook: [-1.05, 0.65, 0],
    score: [0, -0.05, 0], triage: [0, -0.8, 0.1], learn: [1.1, -1.2, 0], draft: [0, -1.65, 0],
    memo: [-1.1, -2.05, 0], finalize: [0, -2.55, 0],
  };
  const edges: [string, string][] = [
    ["prepare", "analyze"], ["prepare", "obligations"], ["analyze", "playbook"], ["playbook", "score"],
    ["obligations", "score"], ["score", "triage"], ["triage", "learn"], ["learn", "draft"],
    ["draft", "memo"], ["memo", "finalize"], ["memo", "draft"],
  ];
  const human = new Set(["triage", "memo"]);
  const { positions, heat } = fill(count, 3, [
    ...Object.entries(n).map(([key, at]) => ({ weight: human.has(key) ? 9 : 6, emit: ball(at, human.has(key) ? 0.3 : 0.2, human.has(key) ? 1 : 0.5, 0.75) })),
    ...edges.map(([a, b]) => ({ weight: 3, emit: stream(n[a], n[b], 0.05, 0.08) })),
  ]);
  const label = (text: string, key: string, dx: number) =>
    ({ text, at: [n[key][0] + dx, n[key][1], 0] as V3, human: human.has(key) });
  return {
    positions, heat,
    lines: seg(edges.map(([a, b]) => [n[a], n[b]])),
    labels: [
      label("Prepare", "prepare", 0.75), label("Finalise", "finalize", 0.75), label("Analyse clauses", "analyze", -0.95), label("Check playbook", "playbook", -0.95),
      label("Extract obligations", "obligations", 0.2), label("Score", "score", 0.7),
      label("You triage", "triage", -0.95), label("Learn", "learn", 0.65), label("Draft memo", "draft", -0.95), label("You approve", "memo", -0.9),
    ],
  };
}

function nexus(count: number): Shape {
  const pages = [-1.5, -0.75, 0, 0.75];
  const query: V3 = [2.35, 0.1, 0.4];
  const picks: V3[] = [[-1.5, 0.8, 0.45], [0, -0.45, -0.3], [0.75, 0.35, 0.5]];
  const { positions, heat } = fill(count, 4, [
    ...pages.map((x) => ({ weight: 18, emit: plane([x, 0, 0], 2.3, 3.2, 22, 18, 0.08) })),
    ...picks.map((p) => ({ weight: 4, emit: ball(p, 0.17, 1, 0.3) })),
    ...picks.map((p) => ({ weight: 4, emit: stream(p, query, 0.04, 1) })),
    { weight: 8, emit: ball(query, 0.32, 0.5) },
  ]);
  return {
    positions, heat,
    lines: seg(picks.map((p) => [p, query])),
    labels: [{ text: "Query", at: [query[0], query[1] - 0.6, query[2]] }, { text: "Chunked pages", at: [-0.4, -2.05, 0] }],
  };
}

function hrms(count: number): Shape {
  const tools: V3[] = [[-1.5, 0.95, 0.3], [1.5, -0.95, 0.3]];
  const modules: V3[] = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    return [Math.cos(a) * 2.45, Math.sin(a) * 2.45, -0.5];
  });
  const loop: Emit = (r) => {
    const a = r() * Math.PI * 2, b = r() * Math.PI * 2, R = 0.82, t = 0.13;
    return { p: [(R + t * Math.cos(b)) * Math.cos(a), (R + t * Math.cos(b)) * Math.sin(a), t * Math.sin(b)], h: 0.5 };
  };
  const { positions, heat } = fill(count, 5, [
    { weight: 30, emit: loop },
    { weight: 8, emit: ball([0, 0, 0], 0.28, 1, 0.3) },
    ...tools.map((t) => ({ weight: 9, emit: ball(t, 0.32, 1) })),
    ...tools.map((t) => ({ weight: 5, emit: stream([0, 0, 0], t, 0.05, 0.5) })),
    ...modules.map((m) => ({ weight: 4, emit: ball(m, 0.19, 0.08) })),
  ]);
  return {
    positions, heat,
    lines: seg([...tools.map((t) => [[0, 0, 0], t] as [V3, V3]), ...modules.map((m, i) => [m, modules[(i + 1) % 9]] as [V3, V3])]),
    labels: [
      { text: "ReAct loop", at: [0, -1.2, 0] },
      { text: "get_my_tasks", at: [tools[0][0], tools[0][1] + 0.55, 0.3] },
      { text: "get_my_profile", at: [tools[1][0], tools[1][1] - 0.55, 0.3] },
    ],
  };
}

function vision(count: number): Shape {
  const layers = [
    { x: -2.1, size: 2.8, n: 26 }, { x: -1.05, size: 2.2, n: 18 },
    { x: 0, size: 1.6, n: 12 }, { x: 1.0, size: 1.05, n: 7 },
  ];
  const outputs: V3[] = Array.from({ length: 7 }, (_, i) => [2.1, 1.5 - i * 0.5, 0]);
  const { positions, heat } = fill(count, 6, [
    ...layers.map((l, i) => ({ weight: 22 - i * 3, emit: plane([l.x, 0, 0], l.size, l.size, l.n, l.n, i === 3 ? 0.5 : 0.08) })),
    ...outputs.map((o, i) => ({ weight: 2, emit: ball(o, 0.13, i === 3 ? 1 : 0.5, 0.4) })),
  ]);
  return {
    positions, heat,
    lines: seg(outputs.map((o) => [[1.0, 0, 0], o] as [V3, V3])),
    labels: [{ text: "Face crop", at: [-2.1, -1.75, 0] }, { text: "ResNet-18", at: [-0.4, -1.45, 0] }, { text: "7 emotions", at: [2.1, -1.95, 0] }],
  };
}

function fingerprint(count: number): Shape {
  const ridges: Emit = (r) => {
    const ridge = 1 + Math.floor(Math.sqrt(r()) * 17);
    const a = r() * Math.PI * 2;
    const rad = ridge * 0.125 * (1 + 0.07 * Math.sin(3 * a + ridge * 0.55) + 0.035 * Math.sin(7 * a - ridge));
    const x = Math.cos(a) * rad * 0.9 + Math.sin(ridge * 0.3) * 0.08;
    const y = Math.sin(a) * rad * 1.18;
    // Breaks in the ridges, like minutiae.
    const gap = Math.sin(a * 5 + ridge * 2.4) > 0.94;
    return { p: [x + (r() - 0.5) * (gap ? 0.3 : 0.025), y + (r() - 0.5) * 0.025, Math.cos(rad * 1.3) * 0.35 + (r() - 0.5) * 0.03], h: gap ? 1 : ridge % 5 === 0 ? 0.5 : 0.08 };
  };
  const { positions, heat } = fill(count, 7, [{ weight: 1, emit: ridges }]);
  return { positions, heat, lines: new Float32Array(), labels: [] };
}

// The FER+ fine-tuned model's confusion matrix as towers: height is the share of each true class.
function matrix(count: number): Shape {
  const parts: Part[] = [];
  const shares = models[2].confusion.map((row) => { const n = row.reduce((a, b) => a + b, 0); return row.map((v) => v / n); });
  shares.forEach((row, i) => row.forEach((v, j) => {
    const x = (j - 3) * 0.52, z = (i - 3) * 0.52, height = 0.04 + v * 2.4;
    // Turned and tipped towards the viewer so every tower is visible.
    const place = (px: number, py: number, pz: number): V3 => {
      const rx = px * 0.81 - pz * 0.59, rz = px * 0.59 + pz * 0.81;
      return [rx, py * 0.86 - rz * 0.51 - 0.3, py * 0.51 + rz * 0.86];
    };
    parts.push({ weight: 1 + height * 9, emit: (r) => ({
      p: place(x + (r() - 0.5) * 0.34, r() < 0.3 ? height : r() * height, z + (r() - 0.5) * 0.34),
      h: i === j ? 0.5 : v > 0.1 ? 1 : 0.06,
    }) });
  }));
  const { positions, heat } = fill(count, 10, parts);
  return { positions, heat, lines: new Float32Array(), labels: [{ text: "Blue: correct. Coral: common mistakes", at: [0, -2.45, 0] }] };
}

function graph(count: number): Shape {
  // Five capability clusters, matching the five groups in the Capabilities section.
  const hubs: V3[] = [[-1.7, 1.25, 0], [1.4, 1.6, -0.4], [2.0, -0.55, 0.3], [0, -1.8, -0.2], [-1.9, -0.7, 0.5]];
  const links: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [1, 4]];
  const { positions, heat } = fill(count, 8, [
    ...hubs.map((h, i) => ({ weight: 14, emit: ball(h, i === 4 ? 0.75 : 0.55, i === 0 ? 1 : i === 1 ? 0.5 : 0.08) })),
    ...links.map(([a, b]) => ({ weight: 4, emit: stream(hubs[a], hubs[b], 0.1, 0.5) })),
  ]);
  return { positions, heat, lines: seg(links.map(([a, b]) => [hubs[a], hubs[b]])), labels: [] };
}

function converge(count: number): Shape {
  const knot: Emit = (r) => {
    const t = r() * Math.PI * 2;
    const R = 1.5 + 0.55 * Math.cos(3 * t);
    const j = () => (r() + r() - 1) * 0.2;
    return { p: [R * Math.cos(2 * t) + j(), R * Math.sin(2 * t) + j(), 0.75 * Math.sin(3 * t) + j()], h: r() < 0.5 ? 0.5 : 0.08 };
  };
  const { positions, heat } = fill(count, 9, [{ weight: 85, emit: knot }, { weight: 15, emit: ball([0, 0, 0], 0.42, 1, 0.4) }]);
  return { positions, heat, lines: new Float32Array(), labels: [] };
}

const builders: Record<Formation, (n: number) => Shape> = {
  core, debate, lexiscan, nexus, hrms, vision, fingerprint, matrix, graph, converge,
};

export const formationNames = Object.keys(builders) as Formation[];
export const buildShape = (name: Formation, count: number) => builders[name](count);
