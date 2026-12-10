"use client";

import { useEffect, useRef } from "react";

const SPOKES = 30;
const RINGS = 24;
/** Pointer reach, in CSS px. */
const REACH = 150;

type Node = { bx: number; by: number; dx: number; dy: number; vx: number; vy: number; heat: number };

/** Small deterministic noise so the web looks hand-spun but renders the same every load. */
function jitter(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * An orb web anchored above the hero. Threads near the pointer are pushed
 * aside, glow red, and spring back. Pauses when off screen, and draws a
 * single still frame for people who prefer reduced motion.
 */
export function WebBackdrop({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    let nodes: Node[][] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let frame = 0;
    let visible = true;
    let last = performance.now();

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cx = width * 0.5;
      cy = -height * 0.1;
      const maxR = Math.hypot(width * 0.62, height * 1.15);
      nodes = Array.from({ length: SPOKES }, (_, i) => {
        const angle = (i / SPOKES) * Math.PI * 2 + (jitter(i + 1) - 0.5) * 0.12;
        return Array.from({ length: RINGS }, (_, j) => {
          const t = (j + 1) / RINGS;
          const r = maxR * (0.035 + 0.965 * Math.pow(t, 1.45)) * (1 + (jitter(i * 31 + j) - 0.5) * 0.035);
          return { bx: cx + Math.cos(angle) * r, by: cy + Math.sin(angle) * r, dx: 0, dy: 0, vx: 0, vy: 0, heat: 0 };
        });
      });
    };

    const step = (dt: number, time: number) => {
      const breeze = reduce ? 0 : Math.sin(time / 2600) * 0.6;
      let energy = 0;
      for (let i = 0; i < SPOKES; i++) {
        for (let j = 0; j < RINGS; j++) {
          const n = nodes[i][j];
          let ax = -60 * n.dx - 9 * n.vx;
          let ay = -60 * n.dy - 9 * n.vy + breeze * (j / RINGS) * 4;
          let heat = 0;
          if (pointer.active) {
            const px = n.bx + n.dx - pointer.x;
            const py = n.by + n.dy - pointer.y;
            const d = Math.hypot(px, py) || 1;
            if (d < REACH) {
              const f = (1 - d / REACH) ** 2;
              ax += (px / d) * f * 2600;
              ay += (py / d) * f * 2600;
              heat = f;
            }
          }
          n.vx += ax * dt;
          n.vy += ay * dt;
          n.dx += n.vx * dt;
          n.dy += n.vy * dt;
          n.heat += (Math.min(1, heat * 1.6) - n.heat) * Math.min(1, dt * 10);
          energy += Math.abs(n.vx) + Math.abs(n.vy) + n.heat;
        }
      }
      return energy;
    };

    const x = (n: Node) => n.bx + n.dx;
    const y = (n: Node) => n.by + n.dy;

    // The silk's colour follows the theme: white threads on dark, dark threads on light.
    let silk = "255,255,255";
    let light = false;
    const readTheme = () => {
      light = document.documentElement.dataset.theme === "light";
      silk = light ? "11,11,14" : "255,255,255";
    };
    readTheme();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      // Spokes, one path.
      ctx.strokeStyle = `rgba(${silk},${light ? 0.09 : 0.075})`;
      ctx.beginPath();
      for (let i = 0; i < SPOKES; i++) {
        ctx.moveTo(cx, cy);
        for (let j = 0; j < RINGS; j++) ctx.lineTo(x(nodes[i][j]), y(nodes[i][j]));
      }
      ctx.stroke();

      // Capture spiral: each thread sags a little toward the hub.
      ctx.strokeStyle = `rgba(${silk},${light ? 0.065 : 0.05})`;
      ctx.beginPath();
      for (let j = 1; j < RINGS; j++) {
        for (let i = 0; i < SPOKES; i++) {
          const a = nodes[i][j];
          const b = nodes[(i + 1) % SPOKES][j];
          const mx = (x(a) + x(b)) / 2;
          const my = (y(a) + y(b)) / 2;
          ctx.moveTo(x(a), y(a));
          ctx.quadraticCurveTo(mx + (cx - mx) * 0.035, my + (cy - my) * 0.035, x(b), y(b));
        }
      }
      ctx.stroke();

      // Threads near the pointer, lit in venom red.
      for (let i = 0; i < SPOKES; i++) {
        for (let j = 0; j < RINGS; j++) {
          const a = nodes[i][j];
          if (a.heat < 0.02) continue;
          ctx.strokeStyle = `rgba(255,51,68,${(a.heat * 0.7).toFixed(3)})`;
          ctx.beginPath();
          if (j > 0) {
            const p = nodes[i][j - 1];
            ctx.moveTo(x(p), y(p));
            ctx.lineTo(x(a), y(a));
          }
          const b = nodes[(i + 1) % SPOKES][j];
          const mx = (x(a) + x(b)) / 2;
          const my = (y(a) + y(b)) / 2;
          ctx.moveTo(x(a), y(a));
          ctx.quadraticCurveTo(mx + (cx - mx) * 0.035, my + (cy - my) * 0.035, x(b), y(b));
          ctx.stroke();
          if (a.heat > 0.35) {
            ctx.fillStyle = `rgba(255,51,68,${(a.heat * 0.9).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x(a), y(a), 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      step(dt, now);
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (reduce || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = pointer.y >= 0 && pointer.y <= rect.height;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    build();
    draw();

    const resize = new ResizeObserver(() => {
      build();
      draw();
    });
    resize.observe(canvas);

    const themeWatch = new MutationObserver(() => {
      readTheme();
      draw();
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    start();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      themeWatch.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
