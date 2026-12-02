"use client";

import { useEffect, useRef } from "react";
import { person } from "@/lib/content";

// The name is the hero. Letters arrive thin and gain weight; near the cursor they thin out again,
// echoing the way the structure above them parts around the pointer.
export default function Hero({ titles, intro }: { titles: string[]; intro: string }) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const h1 = title.current!;
    const line = h1.querySelector<HTMLElement>(".name")!;
    const letters = [...line.querySelectorAll<HTMLElement>("i")];

    // Measure a still copy: the visible letters may be mid-animation at a lighter weight.
    const fit = () => {
      const probe = line.cloneNode(true) as HTMLElement;
      probe.classList.add("probe");
      h1.appendChild(probe);
      const size = parseFloat(getComputedStyle(probe).fontSize);
      const full = (size * h1.clientWidth) / probe.getBoundingClientRect().width;
      probe.remove();
      // Short windows cap the height so the roles and buttons stay on the first screen.
      line.style.fontSize = `${Math.min(full * 0.99, window.innerHeight * 0.31)}px`;
    };
    document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const move = (e: PointerEvent) => {
      if (reduced.matches || document.documentElement.dataset.motion === "off") return;
      for (const el of letters) {
        const r = el.getBoundingClientRect();
        const near = Math.max(0, 1 - Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / (r.height * 1.1));
        el.style.setProperty("--w", String(Math.round(740 - near * 520)));
      }
    };
    window.addEventListener("pointermove", move, { passive: true });

    // The header repeats the name only once the big one has scrolled away.
    const io = new IntersectionObserver(([e]) => document.documentElement.toggleAttribute("data-hero", e.isIntersecting));
    io.observe(h1);

    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", move);
      io.disconnect();
      document.documentElement.removeAttribute("data-hero");
    };
  }, []);

  return (
    <section className="hero" id="top" data-formation="core">
      <h1 ref={title}>
        <span className="sr-only">{person.name}</span>
        <span className="name" aria-hidden="true">
          {person.name.split(" ").map((word, w) => (
            <span key={w} className="word">
              {[...word].map((c, i) => (
                <i key={i} style={{ animationDelay: `${0.25 + (w * 5 + i) * 0.06}s` }}>{c}</i>
              ))}
            </span>
          ))}
        </span>
      </h1>
      <ul className="titles" aria-label="Roles">
        {titles.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <div className="hero-foot">
        <p>{intro}</p>
        <div>
          <div className="actions">
            <a className="button solid" href="#fit">Test me against your job</a>
            <a className="button" href="#work">See the work</a>
            <a className="button" href={person.resume} download>Download résumé</a>
          </div>
          <p className="status">In {person.location}. Open to internships.</p>
        </div>
      </div>
    </section>
  );
}
