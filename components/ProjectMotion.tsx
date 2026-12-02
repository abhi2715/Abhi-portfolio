"use client";

import { useEffect } from "react";
import { progressOf, stepAt } from "@/lib/flow";

// Triggers each project's entrance once, and keeps its stage caption in step with the scroll.
export default function ProjectMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const projects = [...document.querySelectorAll<HTMLElement>(".project")];
    // Content is only ever hidden once this script is running, so it stays readable without it.
    root.classList.add("reveal-ready");

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { (e.target as HTMLElement).dataset.in = ""; io.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -18% 0px" },
    );
    projects.forEach((p) => io.observe(p.querySelector(".project-body")!));

    let raf = 0;
    const update = () => {
      raf = 0;
      for (const p of projects) {
        const r = p.getBoundingClientRect();
        if (r.top > innerHeight) continue;
        // Drop the caption before it unsticks and drifts over the next diagram.
        p.toggleAttribute("data-away", r.bottom < innerHeight * 0.96);
        const progress = progressOf(r.top, r.height, innerHeight);
        p.style.setProperty("--p", progress.toFixed(3));
        const items = p.querySelectorAll<HTMLElement>(".steps li");
        const now = stepAt(progress, items.length);
        items.forEach((li, i) => li.toggleAttribute("data-on", i === now));
      }
    };
    const queue = () => { raf ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      root.classList.remove("reveal-ready");
    };
  }, []);
  return null;
}
