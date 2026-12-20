"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { MotionValue, useMotionValue, useScroll, useSpring } from "motion/react";

// Deterministic PRNG so the star fields look the same on every load.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Stellar-ish palette, pushed a little past realistic so the colours actually
// read at a few pixels wide. White appears twice, blue twice, so it isn't a rainbow.
const STAR_COLORS: [number, number, number][] = [
  [255, 255, 255],
  [255, 255, 255],
  [140, 175, 255],
  [140, 175, 255],
  [184, 90, 60],
];

// Depth planes, far to near. `travel` is how many vh the plane slides over the
// whole page: the nearer the plane, the further it travels, and that speed
// difference is what reads as depth. `sway` is the pointer parallax in px, and
// `drift` is how far (px) each star wanders around its own spot on its own.
const STAR_LAYERS = [
  { travel: 14, count: 200, size: [1.5, 2.8], drift: 1.5, sway: 5, seed: 7 },
  { travel: 40, count: 50, size: [2.4, 4.2], drift: 3.5, sway: 12, seed: 21 },
  { travel: 90, count: 30, size: [4, 7.5], drift: 7, sway: 24, seed: 42 },
];

type Star = {
  x: number; // 0..1 across the screen
  y: number; // in screen heights, the plane is taller than the screen by `travel`
  r: number;
  alpha: number;
  color: number;
  ampX: number;
  ampY: number;
  freqX: number;
  freqY: number;
  phaseX: number;
  phaseY: number;
};

type StarField = { layer: (typeof STAR_LAYERS)[number]; stars: Star[] };

function makeStarField(layer: (typeof STAR_LAYERS)[number]): StarField {
  const rand = mulberry32(layer.seed);
  const tau = Math.PI * 2;
  const stars = Array.from({ length: layer.count }, (): Star => ({
    x: -0.03 + rand() * 1.06, // a little overscan for the sideways sway
    y: rand() * (1 + layer.travel / 100),
    r: layer.size[0] + rand() * (layer.size[1] - layer.size[0]),
    alpha: 0.55 + rand() * 0.45,
    color: Math.floor(rand() * STAR_COLORS.length),
    ampX: layer.drift * (0.4 + rand() * 0.6),
    ampY: layer.drift * (0.4 + rand() * 0.6),
    freqX: tau / (7 + rand() * 9), // one wander every 7-16 s, each star on its own beat
    freqY: tau / (7 + rand() * 9),
    phaseX: rand() * tau,
    phaseY: rand() * tau,
  }));
  return { layer, stars };
}

const STAR_FIELDS = STAR_LAYERS.map(makeStarField);

// One pre-rendered soft dot per colour: a pale core fading through the colour
// into transparency. Drawing a scaled sprite per star is far cheaper than a
// gradient per star per frame.
function makeSprite([red, green, blue]: [number, number, number]): HTMLCanvasElement {
  const size = 64;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  glow.addColorStop(0, `rgb(${(red + 255) >> 1},${(green + 255) >> 1},${(blue + 255) >> 1})`);
  glow.addColorStop(0.2, `rgb(${red},${green},${blue})`);
  glow.addColorStop(0.5, `rgba(${red},${green},${blue},0.28)`);
  glow.addColorStop(1, `rgba(${red},${green},${blue},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

type SceneProps = { progress: MotionValue<number>; sway: MotionValue<number> };

// Draws every star plane on one canvas. The stars are individual, so each has
// its own colour and its own slow wander; the canvas is what lets them move
// independently (a DOM-per-plane approach can only move a whole plane at once).
function StarCanvas({ progress, sway }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sprites = STAR_COLORS.map(makeSprite);
    // Reduced motion: one static frame, no wander, no parallax.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;

    const draw = (now: number) => {
      // Hidden (display: none) means no size: skip the work but keep the loop
      // alive, so it picks up again the moment the canvas is shown.
      if (!width || !height) {
        if (!still) frame = requestAnimationFrame(draw);
        return;
      }
      const t = still ? 0 : now / 1000;
      const scroll = still ? 0 : progress.get();
      const pointer = still ? 0 : sway.get();
      ctx.clearRect(0, 0, width, height);
      for (const { layer, stars } of STAR_FIELDS) {
        const shiftX = pointer * 2 * layer.sway; // sway runs -0.5..0.5
        const shiftY = scroll * (layer.travel / 100) * height;
        for (const star of stars) {
          const y = star.y * height - shiftY + (still ? 0 : star.ampY * Math.sin(t * star.freqY + star.phaseY));
          if (y < -star.r || y > height + star.r) continue;
          const x = star.x * width + shiftX + (still ? 0 : star.ampX * Math.sin(t * star.freqX + star.phaseX));
          ctx.globalAlpha = star.alpha;
          ctx.drawImage(sprites[star.color], x - star.r, y - star.r, star.r * 2, star.r * 2);
        }
      }
      ctx.globalAlpha = 1;
      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!still) frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [progress, sway]);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />;
}

// Soft colour clouds behind the stars, so the sky reads as deep indigo rather
// than flat black. Pure CSS: big blurred radial blobs that drift very slowly.
const NEBULA_CLOUDS = [
  { pos: "-top-[15%] -left-[10%] h-[60vh] w-[60vw]", color: "rgba(99,102,241,0.38)", duration: "38s" }, // indigo
  { pos: "top-[30%] -right-[15%] h-[55vh] w-[55vw]", color: "rgba(168,85,247,0.28)", duration: "46s" }, // violet
  { pos: "-bottom-[20%] left-[15%] h-[55vh] w-[65vw]", color: "rgba(14,165,233,0.26)", duration: "52s" }, // sky blue
  { pos: "top-[55%] -left-[10%] h-[35vh] w-[35vw]", color: "rgba(236,72,153,0.16)", duration: "60s" }, // rose accent
];

function Nebula() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#0a1030,#150f3d_45%,#0b1a3f)]" />
      {NEBULA_CLOUDS.map((cloud) => (
        <div
          key={cloud.pos}
          className={`absolute rounded-full blur-3xl animate-[tupah-blob-float_var(--d)_ease-in-out_infinite] motion-reduce:animate-none ${cloud.pos}`}
          style={
            {
              "--d": cloud.duration,
              background: `radial-gradient(closest-side, ${cloud.color}, transparent)`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

// The whole scene: stars on a canvas plus a vignette, pinned to the viewport.
// It reads page scroll progress and pointer sway itself, so a page only has to
// drop it in and use className for stacking and visibility (e.g.
// "-z-10 hidden dark:block" to show it in dark mode only). Pass `nebula` to
// paint its own indigo sky and colour clouds; without it the scene is
// transparent stars over whatever the page puts behind it.
export function SpaceScene({ className = "", nebula = false }: { className?: string; nebula?: boolean }) {
  // Whole-page progress drives the scene; one spring smooths every layer.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 30, mass: 0.4 });

  // Pointer parallax: -0.5 (left edge) .. 0.5 (right edge), fine pointers only.
  const pointerX = useMotionValue(0);
  const sway = useSpring(pointerX, { stiffness: 50, damping: 20, mass: 0.6 });
  useEffect(() => {
    const canSway =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canSway) return;
    const onMove = (e: PointerEvent) => pointerX.set(e.clientX / window.innerWidth - 0.5);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerX]);

  return (
    <div aria-hidden className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}>
      {nebula && <Nebula />}
      <StarCanvas progress={progress} sway={sway} />
      {/* vignette: lighter with the nebula so the edges don't go black */}
      <div
        className={`absolute inset-0 ${
          nebula
            ? "bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(5,8,25,0.4))]"
            : "bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55))]"
        }`}
      />
    </div>
  );
}
