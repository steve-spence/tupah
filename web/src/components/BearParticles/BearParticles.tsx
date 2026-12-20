"use client";

import { useEffect, useRef } from "react";

// Deterministic PRNG so the bear and its scatter directions are the same every load.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const inCircle = (x: number, y: number, cx: number, cy: number, r: number) =>
  (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
const inEllipse = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) =>
  ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

// A front-facing bear head in a roughly -0.6..0.6 box: head, two ears with
// hollow centres, two eye holes, and a snout drawn as a ring with a nose.
function inBear(x: number, y: number) {
  const body =
    inCircle(x, y, 0, 0.05, 0.42) || inCircle(x, y, -0.33, -0.38, 0.16) || inCircle(x, y, 0.33, -0.38, 0.16);
  if (!body) return false;
  if (inCircle(x, y, -0.33, -0.38, 0.075) || inCircle(x, y, 0.33, -0.38, 0.075)) return false; // inner ears
  if (inCircle(x, y, -0.15, -0.05, 0.045) || inCircle(x, y, 0.15, -0.05, 0.045)) return false; // eyes
  if (inEllipse(x, y, 0, 0.2, 0.14, 0.1)) return inEllipse(x, y, 0, 0.14, 0.055, 0.036); // snout hollow, nose inside
  return true;
}

const COLORS = ["255,255,255", "255,255,255", "190,210,255", "210,190,255"];

type Particle = {
  x: number; // bear-space target
  y: number;
  r: number;
  color: string;
  angle: number; // scatter direction
  dist: number; // scatter distance as a fraction of the container's larger side
  phase: number;
  wobble: number;
};

function makeParticles(): Particle[] {
  const rand = mulberry32(11);
  const step = 0.0155; // grid spacing in bear space; ~1700 points
  const out: Particle[] = [];
  for (let gy = -0.6; gy <= 0.6; gy += step) {
    for (let gx = -0.6; gx <= 0.6; gx += step) {
      const x = gx + (rand() - 0.5) * step * 0.9;
      const y = gy + (rand() - 0.5) * step * 0.9;
      if (!inBear(x, y)) continue;
      out.push({
        x,
        y,
        r: 0.8 + rand() * 1.1,
        color: COLORS[Math.floor(rand() * COLORS.length)],
        angle: rand() * Math.PI * 2,
        dist: 0.25 + rand() * 0.9,
        phase: rand() * Math.PI * 2,
        wobble: 0.6 + rand() * 1.4,
      });
    }
  }
  return out;
}

const PARTICLES = makeParticles();

const easeOut = (t: number) => 1 - (1 - t) ** 3;

// A bear made of light particles. It assembles when the page loads and
// scatters outward as you scroll away from the top. Fills its (positioned)
// parent; put it behind the hero text.
export function BearParticles({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let width = 0;
    let height = 0;
    let frame = 0;
    let cleared = false;

    const draw = (now: number) => {
      // Scattered fully (or off-screen): nothing to draw, but keep listening for the scroll back.
      const scrollP = Math.min(1, Math.max(0, window.scrollY / (Math.max(height, 1) * 0.9)));
      const intro = still ? 0 : Math.max(0, 1 - (now - start) / 1800);
      const p = Math.max(easeOut(scrollP), easeOut(intro)); // 0 = bear, 1 = scattered

      if (width && height) {
        if (p >= 1 && scrollP >= 1) {
          if (!cleared) ctx.clearRect(0, 0, width, height);
          cleared = true;
        } else {
          cleared = false;
          ctx.clearRect(0, 0, width, height);
          const size = Math.min(width * 0.6, height * 0.8); // bear box edge in px
          const cx = width >= 768 ? width * 0.68 : width / 2; // right of the hero text on wide screens
          const cy = height * 0.46;
          const reach = Math.max(width, height);
          const t = still ? 0 : now / 1000;
          const alpha = (1 - p) ** 1.5;
          for (const s of PARTICLES) {
            const bx = cx + s.x * size + (still ? 0 : Math.sin(t * s.wobble + s.phase) * 1.2);
            const by = cy + s.y * size + (still ? 0 : Math.cos(t * s.wobble * 0.8 + s.phase) * 1.2);
            const x = bx + Math.cos(s.angle) * s.dist * reach * p;
            const y = by + Math.sin(s.angle) * s.dist * reach * p - p * p * height * 0.15;
            if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;
            ctx.fillStyle = `rgba(${s.color},${(0.35 + 0.65 * alpha).toFixed(3)})`;
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.beginPath();
            ctx.arc(x, y, s.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }
      frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cleared = false;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`absolute inset-0 size-full ${className}`} />;
}
