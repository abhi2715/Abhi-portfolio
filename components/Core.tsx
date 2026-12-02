"use client";

import { useEffect, useRef, useState } from "react";
import type { Formation } from "@/lib/content";
import { flowOrder, progressOf, steps } from "@/lib/flow";

const VERT = /* glsl */ `
attribute vec3 aTo;
attribute float aHeat;
attribute float aHeatTo;
attribute float aSeed;
attribute float aOrder;
attribute float aOrderTo;
uniform float uStage, uFlow;
varying float vLit;
uniform float uMix, uTime, uSize, uPulse, uIntro, uMotion, uAspect, uForce;
uniform vec2 uPointer;
varying float vHeat;
varying float vDepth;

void main() {
  // Each particle leaves at its own moment, so a change of shape reads as a migration.
  float t = clamp((uMix * 1.45) - aSeed * 0.45, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(position, aTo, t);

  float travel = sin(t * 3.14159);
  p += travel * 0.55 * vec3(sin(aSeed * 91.0 + p.y), cos(aSeed * 57.0 + p.z), sin(aSeed * 33.0 + p.x));
  p += uMotion * 0.018 * vec3(sin(uTime * 0.9 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 70.0), sin(uTime * 0.8 + aSeed * 20.0));
  p *= 1.0 + (1.0 - uIntro) * (1.5 + aSeed * 2.5);
  p *= 1.0 + uPulse * 0.09 * sin(length(p) * 5.0 - uTime * 9.0);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.7 + aSeed * 0.8) * (8.0 / -mv.z);
  vHeat = mix(aHeat, aHeatTo, t);

  // In a project, the system "runs": particles light in order as the section is scrolled.
  float order = mix(aOrder, aOrderTo, t);
  float reached = smoothstep(order - 0.04, order + 0.02, uStage * 1.08);
  float front = (1.0 - smoothstep(0.0, 0.09, abs(uStage * 1.08 - order))) * uFlow;
  vLit = mix(1.0, mix(0.2, 1.0, reached), uFlow);
  gl_PointSize *= 1.0 + front * 1.1;
  vHeat = mix(vHeat, 1.0, front);

  // The structure parts around the cursor and warms where it is disturbed.
  vec2 away = (gl_Position.xy / gl_Position.w - uPointer) * vec2(uAspect, 1.0);
  float push = smoothstep(0.34, 0.0, length(away)) * uForce;
  gl_Position.xy += normalize(away + 0.0001) / vec2(uAspect, 1.0) * push * (0.05 + aSeed * 0.08) * gl_Position.w;
  gl_PointSize *= 1.0 + push * 0.7;
  vHeat = mix(vHeat, 1.0, push * 0.85);
  vDepth = smoothstep(11.5, 6.0, -mv.z);
}
`;

const FRAG = /* glsl */ `
uniform float uOpacity;
varying float vLit;
varying float vHeat;
varying float vDepth;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  vec3 ink = vec3(0.13, 0.15, 0.29);
  vec3 blue = vec3(0.17, 0.23, 0.91);
  vec3 coral = vec3(0.95, 0.33, 0.2);
  vec3 c = vHeat < 0.5 ? mix(ink, blue, vHeat * 2.0) : mix(blue, coral, (vHeat - 0.5) * 2.0);
  float a = smoothstep(0.5, 0.28, d) * mix(0.28, 0.95, vDepth) * uOpacity * vLit;
  gl_FragColor = vec4(c, a);
}
`;

export default function Core() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labelLayer = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const pausedRef = useRef(false);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    document.documentElement.dataset.motion = paused ? "off" : "on";
    wake.current();
  }, [paused]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      // Let the text paint and become usable first; the 3D layer arrives in the next quiet moment.
      await new Promise<void>((done) => {
        const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 200));
        if (document.readyState === "complete") idle();
        else window.addEventListener("load", idle, { once: true });
      });
      if (disposed) return;
      const [THREE, { buildShape }] = await Promise.all([import("three"), import("@/lib/formations")]);
      if (disposed || !canvas.current) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: false, powerPreference: "high-performance" });
      } catch {
        setFailed(true);
        return;
      }

      const small = window.innerWidth < 900;
      const count = small ? 4200 : 11000;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
      camera.position.z = 9;
      const group = new THREE.Group();
      scene.add(group);

      const cache = new Map<Formation, ReturnType<typeof buildShape>>();
      const shape = (n: Formation) => {
        if (!cache.has(n)) cache.set(n, buildShape(n, count));
        return cache.get(n)!;
      };

      const geo = new THREE.BufferGeometry();
      const attr = (size: number) => {
        const a = new THREE.BufferAttribute(new Float32Array(count * size), size);
        a.setUsage(THREE.DynamicDrawUsage);
        return a;
      };
      const from = attr(3), to = attr(3), heatFrom = attr(1), heatTo = attr(1), orderFrom = attr(1), orderTo = attr(1);
      const seeds = new THREE.BufferAttribute(Float32Array.from({ length: count }, (_, i) => (Math.sin(i * 12.9898) * 43758.5453) % 1).map(Math.abs), 1);
      geo.setAttribute("position", from);
      geo.setAttribute("aTo", to);
      geo.setAttribute("aHeat", heatFrom);
      geo.setAttribute("aHeatTo", heatTo);
      geo.setAttribute("aSeed", seeds);
      geo.setAttribute("aOrder", orderFrom);
      geo.setAttribute("aOrderTo", orderTo);

      const uniforms = {
        uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 3 }, uPulse: { value: 0 },
        uIntro: { value: 0 }, uMotion: { value: 1 }, uOpacity: { value: 1 },
        uAspect: { value: 1 }, uForce: { value: 0 }, uStage: { value: 0 }, uFlow: { value: 0 }, uPointer: { value: new THREE.Vector2(9, 9) },
      };
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      group.add(points);

      const lineMat = new THREE.LineBasicMaterial({ color: 0x2b3be8, transparent: true, opacity: 0 });
      const lines = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat);
      lines.frustumCulled = false;
      group.add(lines);

      // Sections declare which formation they want with data-formation.
      const anchors = [...document.querySelectorAll<HTMLElement>("[data-formation]")].map((el) => ({ el, name: el.dataset.formation as Formation }));

      let pair: [Formation, Formation] | null = null;
      const setPair = (a: Formation, b: Formation) => {
        if (pair && pair[0] === a && pair[1] === b) return;
        pair = [a, b];
        from.array.set(shape(a).positions);
        to.array.set(shape(b).positions);
        heatFrom.array.set(shape(a).heat);
        heatTo.array.set(shape(b).heat);
        for (const [attribute, name] of [[orderFrom, a], [orderTo, b]] as const) {
          const p = shape(name).positions;
          for (let i = 0; i < count; i++) attribute.array[i] = flowOrder(name, p[i * 3], p[i * 3 + 1]);
          attribute.needsUpdate = true;
        }
        from.needsUpdate = to.needsUpdate = heatFrom.needsUpdate = heatTo.needsUpdate = true;
      };

      let shown: Formation | null = null;
      let labelEls: { el: HTMLSpanElement; at: InstanceType<typeof THREE.Vector3>; order: number }[] = [];
      const show = (n: Formation) => {
        if (shown === n) return;
        shown = n;
        lines.geometry.dispose();
        lines.geometry = new THREE.BufferGeometry();
        lines.geometry.setAttribute("position", new THREE.BufferAttribute(shape(n).lines, 3));
        const layer = labelLayer.current!;
        layer.replaceChildren();
        labelEls = shape(n).labels.map((l) => {
          const el = document.createElement("span");
          el.textContent = l.text;
          if (l.human) el.dataset.human = "";
          layer.appendChild(el);
          return { el, at: new THREE.Vector3(...l.at), order: flowOrder(n, l.at[0], l.at[1]) };
        });
      };

      // The blend between two sections happens in the middle of the gap between them.
      const target = () => {
        const mid = window.scrollY + window.innerHeight * 0.55;
        let i = 0;
        for (let k = 0; k < anchors.length; k++) if (anchors[k].el.offsetTop <= mid) i = k;
        const next = anchors[i + 1];
        const span = window.innerHeight * 0.6;
        const m = next ? Math.min(1, Math.max(0, (mid - (next.el.offsetTop - span)) / span)) : 0;
        // Progress belongs to whichever project is on screen as the current shape.
        const el = (m > 0.5 && next ? next : anchors[i]).el;
        const r = el.getBoundingClientRect();
        return { a: anchors[i].name, b: (next ?? anchors[i]).name, m, progress: progressOf(r.top, r.height, window.innerHeight) };
      };

      let w = 0, h = 0, baseScale = 1, pointSize = 3;
      const resize = () => {
        w = window.innerWidth;
        h = canvas.current!.clientHeight;
        const dpr = Math.min(window.devicePixelRatio, w < 900 ? 1.5 : 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        uniforms.uAspect.value = camera.aspect;
        camera.updateProjectionMatrix();
        pointSize = (w < 900 ? 2.2 : 2.35) * dpr;
        baseScale = w < 900 ? Math.min(0.72, w / 620) : Math.min(1, w / 1500 + 0.08);
        wake.current();
      };

      const pointer = { x: 0, y: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.x = e.clientX / window.innerWidth - 0.5;
        pointer.y = e.clientY / window.innerHeight - 0.5;
        uniforms.uPointer.value.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
      };
      const onPulse = () => { uniforms.uPulse.value = 1; wake.current(); };

      let raf = 0, last = performance.now();
      const v = new THREE.Vector3();
      const frame = (now: number) => {
        raf = 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const still = pausedRef.current;
        const { a, b, m, progress } = target();
        const blend = still ? (m > 0.5 ? 1 : 0) : m;
        setPair(a, b);
        uniforms.uMix.value = blend;
        uniforms.uMotion.value = still ? 0 : 1;
        uniforms.uIntro.value = still ? 1 : Math.min(1, uniforms.uIntro.value + dt * 0.55 * (1.08 - uniforms.uIntro.value) * 2.4);
        uniforms.uPulse.value = still ? 0 : uniforms.uPulse.value * Math.pow(0.2, dt);
        if (!still) uniforms.uTime.value += dt;
        uniforms.uForce.value = still || !matchMedia("(pointer: fine)").matches ? 0 : 1;

        const current = blend > 0.5 ? b : a;
        show(current);
        const running = !still && current in steps;
        uniforms.uFlow.value += ((running ? 1 : 0) - uniforms.uFlow.value) * (still ? 1 : 1 - Math.pow(0.02, dt));
        uniforms.uStage.value += (progress - uniforms.uStage.value) * (still ? 1 : 1 - Math.pow(0.001, dt));
        const settled = Math.abs(blend - 0.5) * 2;
        lineMat.opacity = 0.22 * Math.max(0, settled * 1.6 - 0.6) * uniforms.uIntro.value;

        // Free-form shapes turn slowly; diagrams only sway so they stay readable.
        const free = current === "core" || current === "converge" || current === "graph";
        const ease = still ? 1 : 1 - Math.pow(0.04, dt);
        if (free) {
          if (!still) group.rotation.y += dt * 0.12;
        } else {
          const turn = Math.PI * 2;
          const facing = Math.round(group.rotation.y / turn) * turn;
          const sway = still ? 0 : Math.sin(uniforms.uTime.value * 0.35) * 0.14 + pointer.x * 0.2;
          group.rotation.y += (facing + sway - group.rotation.y) * ease;
        }
        group.rotation.x += ((still ? 0 : pointer.y * 0.12) - group.rotation.x) * ease;

        // Placement: beside the text on wide screens, above it on narrow ones.
        const wide = w >= 900;
        const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
        const halfW = halfH * camera.aspect;
        const centred = current === "converge";
        const hero = current === "core" && window.scrollY < h * 0.5;
        const wantX = wide && !centred && !hero ? halfW * 0.49 : 0;
        const wantYPos = hero ? halfH * (wide ? 0.34 : 0.38) : wide ? (centred ? 0.55 : free ? 0 : 0.28) : halfH * (current === "core" ? 0.42 : 0.48);
        // Diagrams must fit whole inside their half of the screen, with room for the caption.
        const fit = wide ? Math.min(baseScale, (halfW * 0.45) / 2.75, (halfH * 0.7) / 2.7) : baseScale;
        const heroScale = wide ? Math.min((halfH * 0.62) / 2.4, (halfW * 0.7) / 2.4) : baseScale * 0.92;
        const wantScale = hero ? heroScale : free ? baseScale : fit;
        group.position.x += (wantX - group.position.x) * ease;
        group.position.y += (wantYPos - group.position.y) * ease;
        group.scale.setScalar(group.scale.x + (wantScale - group.scale.x) * ease);

        // Quiet the structure where long text has to sit over it.
        const dim = current === "graph" ? 0.6 : centred ? 0.26 : 1;
        const wantOpacity = wide ? dim : window.scrollY < h * 0.3 ? 0.9 : 0.3;
        uniforms.uOpacity.value += (wantOpacity - uniforms.uOpacity.value) * ease;

        uniforms.uSize.value += (pointSize * (hero ? 1.45 : 1) - uniforms.uSize.value) * ease;
        renderer.render(scene, camera);

        group.updateMatrixWorld();
        const labelAlpha = wide ? Math.max(0, settled * 2 - 1) : 0;
        labelLayer.current!.style.opacity = String(labelAlpha);
        if (labelAlpha > 0) {
          for (const l of labelEls) {
            v.copy(l.at).applyMatrix4(group.matrixWorld).project(camera);
            const half = l.el.offsetWidth / 2;
            const x = Math.min(w - half - 12, Math.max(half + 12, ((v.x + 1) / 2) * w));
            l.el.style.opacity = !running || l.order <= uniforms.uStage.value * 1.08 + 0.04 ? "1" : "0.25";
            l.el.style.transform = `translate(-50%,-50%) translate(${x}px, ${((1 - v.y) / 2) * h}px)`;
          }
        }

        if (!still && !document.hidden) raf = requestAnimationFrame(frame);
      };

      wake.current = () => {
        if (!raf && !disposed) { last = performance.now(); raf = requestAnimationFrame(frame); }
      };
      // When paused, still redraw on scroll so the structure matches the section.
      const onScroll = () => wake.current();
      const onVisible = () => wake.current();

      resize();
      window.addEventListener("resize", resize);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("core:pulse", onPulse);
      document.addEventListener("visibilitychange", onVisible);
      canvas.current.dataset.ready = "";
      wake.current();

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("core:pulse", onPulse);
        document.removeEventListener("visibilitychange", onVisible);
        geo.dispose(); mat.dispose(); lines.geometry.dispose(); lineMat.dispose(); renderer.dispose();
      };
    })().catch(() => setFailed(true));

    return () => { disposed = true; cleanup(); };
  }, []);

  if (failed) return <div className="core-fallback" aria-hidden="true" />;
  return (
    <>
      <div className="core" aria-hidden="true">
        <canvas ref={canvas} />
        <div className="core-labels" ref={labelLayer} />
      </div>
      <button type="button" className="motion-toggle" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
        {paused ? "Play motion" : "Pause motion"}
      </button>
    </>
  );
}
