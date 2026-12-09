"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { SpaceScene } from "@/components/SpaceScene/SpaceScene";

// Scroll-reveal wrapper: children fade up into view as the user scrolls
function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

const PANELS = [
    {
        kicker: "01 · Low orbit",
        title: "Barely moving",
        body: "The faintest stars hardly shift. Watch the closer ones — they slip past much faster.",
    },
    {
        kicker: "02 · Mid field",
        title: "Every layer, its own speed",
        body: "Your eye reads the difference in speed as distance. That's the entire trick.",
    },
    {
        kicker: "03 · Deep field",
        title: "Nothing here is a picture",
        body: "Every star on this page is drawn in code — no images loaded.",
    },
];

export default function SpacePage() {
    const heroRef = useRef<HTMLElement>(null);

    // The headline fades and lifts away as the hero scrolls off.
    const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
    const heroOpacity = useTransform(heroProgress, [0, 0.75], [1, 0]);
    const heroY = useTransform(heroProgress, [0, 1], ["0vh", "-18vh"]);

    return (
        // The scene is position: fixed, so clip-path on this wrapper is what keeps
        // it from painting over the footer. A space scene is dark in both themes;
        // only the backdrop changes (near-black in light, pure black in dark).
        <div className="relative isolate bg-[#03070f] text-white [clip-path:inset(0)] dark:bg-black">
            <SpaceScene className="z-0" />

            <div className="relative z-10">
                <Link
                    href="/"
                    className="absolute left-4 top-4 z-20 flex items-center gap-2 text-sm text-white/60 hover:text-white"
                >
                    <ArrowLeft className="size-4" /> Tupah
                </Link>

                <section
                    ref={heroRef}
                    className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center"
                >
                    <motion.div
                        style={{ opacity: heroOpacity, y: heroY }}
                        className="motion-reduce:transform-none!"
                    >
                        <p className="mb-4 text-xs uppercase tracking-[0.4em] text-white/60">A Tupah experiment</p>
                        <h1 className="bg-linear-to-b from-white to-white/40 bg-clip-text text-6xl font-bold uppercase tracking-[0.15em] text-transparent sm:text-8xl md:text-9xl">
                            Space
                        </h1>
                        <p className="mt-6 text-lg text-white/70">Scroll to drift.</p>
                    </motion.div>
                    <ChevronDown className="absolute bottom-10 size-8 text-white/50 motion-safe:animate-bounce" />
                </section>

                {PANELS.map((panel, i) => (
                    <section key={panel.kicker} className="flex min-h-[90vh] items-center px-6 sm:px-12 md:px-24">
                        <Reveal
                            className={`max-w-md rounded-2xl border border-white/10 bg-black/30 p-8 motion-reduce:transform-none! ${i % 2 ? "ml-auto text-right" : ""
                                }`}
                        >
                            <p className="text-xs uppercase tracking-[0.3em] text-white/50">{panel.kicker}</p>
                            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{panel.title}</h2>
                            <p className="mt-4 text-white/70">{panel.body}</p>
                        </Reveal>
                    </section>
                ))}

                <section className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
                    <Reveal className="motion-reduce:transform-none!">
                        <p className="text-white/60">That's the edge of the map.</p>
                        <Link
                            href="/"
                            className="mt-6 inline-block rounded-full border border-white/30 px-6 py-2 text-sm hover:border-white hover:bg-white/10"
                        >
                            Back to Tupah
                        </Link>
                    </Reveal>
                </section>
            </div>
        </div>
    );
}
