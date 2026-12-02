import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyse, notYet, samples, skills } from "../lib/fit.ts";
import { models } from "../lib/ml-data.ts";
import { buildShape, formationNames } from "../lib/formations.ts";
import { flowOrder, progressOf, stepAt, steps } from "../lib/flow.ts";
import { main, ordered, softwareEngineer } from "../lib/variants.ts";

const names = (list: { name: string }[]) => list.map((s) => s.name);

test("fit check separates proven, résumé-only and missing skills", () => {
  const r = analyse("LangGraph, GraphRAG and Kubernetes");
  assert.ok(names(r.proven).includes("LangGraph"));
  assert.deepEqual(names(r.listed), ["GraphRAG"]);
  assert.deepEqual(names(r.missing), ["Kubernetes"]);
});

test("fit check does not over-claim on look-alike words", () => {
  const r = analyse("We value trust, a good storage solution, JavaScript and a ReAct agent. Go getters welcome.");
  const all = [...names(r.proven), ...names(r.missing)];
  for (const wrong of ["Rust", "Java", "Go", "React / Next.js", "Retrieval-augmented generation"]) assert.ok(!all.includes(wrong), wrong);
});

test("fit check finds nothing in unrelated text, and every sample finds something", () => {
  const r = analyse("Seeking a pastry chef.");
  assert.equal(r.proven.length + r.listed.length + r.missing.length, 0);
  for (const s of samples) assert.ok(analyse(s.text).proven.length >= 4, s.label);
  assert.equal(new Set(names([...skills, ...notYet])).size, skills.length + notYet.length);
});

test("confusion matrices agree with the headline accuracy and test set size", () => {
  for (const [i, n] of [7178, 7178, 3519].entries()) {
    const m = models[i];
    const total = m.confusion.flat().reduce((a, b) => a + b, 0);
    const right = m.confusion.reduce((a, row, j) => a + row[j], 0);
    assert.equal(total, n, m.label);
    assert.ok(Math.abs((right / total) * 100 - m.accuracy) < 0.06, m.label);
  }
});

test("every formation fills every particle with finite values", () => {
  for (const name of formationNames) {
    const s = buildShape(name, 1000);
    assert.equal(s.positions.length, 3000, name);
    assert.equal(s.heat.length, 1000, name);
    assert.ok(s.positions.every(Number.isFinite), name);
    assert.ok(s.positions.every((v) => Math.abs(v) < 5), `${name} stays in frame`);
    assert.equal(s.lines.length % 6, 0, name);
  }
});

test("project flows run in the right order and progress stays in range", () => {
  assert.ok(flowOrder("lexiscan", 0, 2.35) < flowOrder("lexiscan", 0, -2.05));
  assert.ok(flowOrder("debate", -1.55, 1.15) < flowOrder("debate", -0.1, -1.4));
  assert.ok(flowOrder("vision", -2.1, 0) < flowOrder("vision", 2.1, 0));
  assert.equal(progressOf(900, 1200, 900), 0);
  assert.equal(progressOf(-5000, 1200, 900), 1);
  assert.equal(stepAt(1, 4), 3);
  for (const list of Object.values(steps)) assert.equal(list!.length, 4);
});

test("the software engineer variant reorders without dropping anything", () => {
  const ids = [...softwareEngineer.projectOrder!];
  assert.equal(new Set(ids).size, 6);
  assert.deepEqual(ordered(["a", "b"], (x) => x, ["b", "a"]), ["b", "a"]);
  assert.deepEqual(ordered(["a", "b"], (x) => x, main.projectOrder), ["a", "b"]);
  const content = readFileSync(new URL("../lib/content.ts", import.meta.url), "utf8");
  for (const id of ids) assert.ok(content.includes(`id: "${id}"`), id);
  for (const name of softwareEngineer.capabilityOrder!) assert.ok(content.includes(`name: "${name}"`), name);
  assert.equal(softwareEngineer.capabilityOrder!.length, 5);
});
