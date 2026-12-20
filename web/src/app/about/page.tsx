"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Header } from "@/components/Header/Header";
import { SpaceScene } from "@/components/SpaceScene/SpaceScene";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ProjectIcon } from "@/components/ProjectIcon/ProjectIcon";
import { Music, ChartSpline, BookOpenText, WandSparkles } from 'lucide-react';
import { environment } from "@/environments/environment";

// only load in client
const Typewriter = dynamic(() => import("typewriter-effect"), { ssr: false });

// Scroll-reveal wrapper: children fade up into view as the user scrolls
function Reveal({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

// Word-by-word text reveal: each word rises a few pixels and fades in, staggered.
function RevealText({
  children,
  as = "p",
  className,
  delay = 0,
}: {
  children: string;
  as?: "p" | "h2";
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.6 }}
      transition={{ staggerChildren: reduce ? 0 : 0.025, delayChildren: delay }}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <motion.span
            key={i}
            className="inline-block"
            variants={{
              hidden: reduce ? { opacity: 0 } : { opacity: 0, y: "0.5em" },
              show: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        ))}
      </span>
    </Tag>
  );
}

// Soft, slowly-drifting accent blob — decorative "moving component" that sits
// behind panel content. Pure CSS animation, no scroll/ref wiring required.
function AmbientGlow({ className, duration = "16s" }: { className?: string; duration?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute rounded-full bg-[#1272CC]/10 dark:bg-[#9379cc]/15 blur-3xl ${className ?? ""}`}
      style={{ animation: `tupah-blob-float ${duration} ease-in-out infinite` }}
    />
  );
}

const panelGridStyle: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, var(--panel-grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--panel-grid-line) 1px, transparent 1px)",
  backgroundSize: "24px 24px",
};

const panelClassName =
  "relative overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-white/[0.03] [--panel-grid-line:rgba(18,114,204,0.08)] dark:[--panel-grid-line:rgba(147,121,204,0.1)]";

const cardClassName =
  "rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-black/20 transition-colors hover:border-[#1272CC]/50 dark:hover:border-[#9379cc]/50";

const skills = [
  { icon_path: "/icons/react.svg", subscript: "React" },
  { icon_path: "/icons/nextjs.svg", subscript: "Next.js" },
  { icon_path: "/icons/tailwind.svg", subscript: "Tailwind" },
  { icon_path: "/icons/typescript.svg", subscript: "TypeScript" },
  { icon_path: "/icons/html.svg", subscript: "HTML" },
  { icon_path: "/icons/css.svg", subscript: "CSS" },
  { icon_path: "/icons/javascript.svg", subscript: "JavaScript" },
  { icon_path: "/icons/mysql.svg", subscript: "MySQL" },
  { icon_path: "/icons/python.svg", subscript: "Python" },
  { icon_path: "/icons/c_plus_plus.svg", subscript: "C++" },
  { icon_path: "/icons/unity.svg", subscript: "Unity (C#)" },
  { icon_path: "/icons/blender.svg", subscript: "Blender" },
];

export default function AboutPage() {
  return (
    <>
      {/* Background, pinned behind everything. Light: CSS grid, matches the home page.
          Dark: the space scene (the page text is light-on-dark there, so it reads fine over stars). */}
      <div
        className="fixed inset-0 -z-10 bg-white dark:hidden [--grid-line:rgba(0,0,0,0.06)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <SpaceScene className="-z-10 hidden bg-black dark:block" />

      <div className="flex flex-col bg-white dark:bg-transparent transition-colors duration-300">
        {/* Header */}
        <section className="relative">
          <Header data={{ title: "Steven Spencer", subtext: "About me", showLinks: false }} />
        </section>

        {/* Hero: city backdrop, text over a dark gradient so it stays readable in both themes */}
        <section className="w-full px-6 py-16 md:py-24">
          <Reveal className="relative mx-auto h-[28rem] w-full max-w-[90rem] overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 md:h-[36rem]">
            <Image
              src="/pictures/retro-anime-city.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1440px) 1440px, 100vw"
              className="object-cover object-[center_30%]"
            />
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-black/10" />

            <div className="relative flex h-full flex-col justify-end gap-3 p-8 sm:p-12 md:p-16">
              <h2 className="min-h-[1.2em] text-4xl font-bold text-white sm:text-5xl md:text-6xl">
                <span className="sr-only">Steven Spencer</span>
                <span aria-hidden>
                  <Typewriter
                    onInit={(typewriter) => {
                      typewriter
                        .typeString("Steven Spencer")
                        .pauseFor(2500)
                        .deleteAll()
                        .typeString("Steve Spencer")
                        .pauseFor(2500)
                        .deleteAll()
                        .start();
                    }}
                    options={{ loop: true, delay: 70, deleteSpeed: 35 }}
                  />
                </span>
              </h2>
              <RevealText as="p" className="max-w-xl text-lg text-gray-200 sm:text-xl">{"Software engineer specializing in AI automation and full-stack development. I build AI agents, web and mobile applications, and machine learning models."}</RevealText>
            </div>
          </Reveal>
        </section>

        {/* About */}
        <section className="w-full px-6 pb-6 md:pb-10">
          <Reveal className={`mx-auto w-full max-w-4xl p-8 sm:p-12 ${panelClassName}`} style={panelGridStyle}>
            <AmbientGlow className="-bottom-20 -left-16 h-56 w-56" duration="14s" />

            <div className="relative flex flex-col gap-5">
              <RevealText as="h2" className="text-3xl font-bold text-gray-900 dark:text-white">{"About"}</RevealText>
              <RevealText as="p" className="text-gray-700 dark:text-gray-300 leading-relaxed">{"I graduated from Michigan State University with a B.S. in Computer Science, where I also worked as a student network engineer. I now work as a contractor at Meijer, where I built an agent harness for support incidents. It cut the number of incidents teams had to review by 20% and reduced time to resolution by over 25%, while keeping usage costs low."}</RevealText>
              <RevealText as="p" className="text-gray-700 dark:text-gray-300 leading-relaxed">{"Outside of work, I build personal software projects, edit videos, and create 3D assets for games. I also enjoy reading, playing guitar, and staying healthy."}</RevealText>
            </div>
          </Reveal>
        </section>

        {/* Education */}
        <section className="w-full px-6 pb-6 md:pb-10">
          <Reveal className="mx-auto mb-10 max-w-4xl text-center">
            <RevealText as="h2" className="text-3xl font-bold text-gray-900 dark:text-white">{"Education"}</RevealText>
          </Reveal>
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
            {/* MSU Card */}
            <Reveal className={`${cardClassName} p-6`}>
              <div className="flex items-center mb-4">
                <div className="relative w-16 h-16 mr-4 shrink-0">
                  <Image
                    src="/pictures/msu_icon.png"
                    alt="Michigan State University"
                    fill
                    className="object-contain rounded-lg"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Michigan State University
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{"2022 \u2013 2025"}</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-gray-800 dark:text-gray-200 font-semibold">{"B.S. in Computer Science"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Graduated December 2025"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Coursework in machine learning, AI, and full-stack development; won a few AI Club competitions"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Favorite classes: Operating Systems, Parallel Programming, Web Development, Game Development"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Worked as a student network engineer at MSU"}</p>
              </div>
            </Reveal>

            {/* Delta College Card */}
            <Reveal className={`${cardClassName} p-6`}>
              <div className="flex items-center mb-4">
                <div className="relative w-16 h-16 mr-4 shrink-0">
                  <Image
                    src="/pictures/delta_icon.png"
                    alt="Delta College"
                    fill
                    className="object-contain rounded-lg"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Delta College
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{"2020 \u2013 2022"}</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-gray-800 dark:text-gray-200 font-semibold">{"Associate's in Computer Programming"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Graduated May 2022"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Full-stack applications in Java, SQL, and Node.js"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Object-oriented programming, data structures, and algorithms"}</p>
                <p className="text-gray-700 dark:text-gray-300">{"\u2022 Web development and database design projects"}</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Projects */}
        <section className="w-full px-6 pb-6 md:pb-10">
          <Reveal className="mx-auto mb-10 max-w-6xl text-center">
            <RevealText as="h2" className="text-3xl font-bold text-gray-900 dark:text-white">{"Projects"}</RevealText>
          </Reveal>
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Urban Science */}
            <Reveal className={`${cardClassName} p-6 md:col-span-2`}>
              <div className="flex flex-col lg:flex-row items-center justify-center gap-4 mb-3">
                <div className="shrink-0">
                  <Image
                    className="select-none bg-white rounded-sm p-2"
                    width={300}
                    height={60}
                    src="/urbanscience.svg"
                    alt="Urban Science"
                  />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Dealership Site Planning with AI
                </h3>
              </div>
              <p className="text-gray-700 dark:text-gray-400">{"A team of six of us built a web app for Urban Science that helps OEM planners decide where a new dealership could open. It analyzed Ford's KPIs to find promising areas in Michigan and checked them against state law. I built the retrieval-augmented generation (RAG) part, which searches the relevant legal documents and pulls out what applies to a given location."}</p>
            </Reveal>

            {/* Blog Portfolio */}
            <Reveal className={`${cardClassName} p-6`}>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                <BookOpenText className="inline-block text-amber-400 mr-1" /> This site
              </h3>
              <p className="text-gray-700 dark:text-gray-400 mb-4">{"A blogging platform built with Next.js, TypeScript, and Tailwind. Users can write posts, comment, like, and see analytics for their own posts. Data and image storage are on Supabase."}</p>
              <Link
                href="/blog"
                className="text-[#1272CC] dark:text-[#9379cc] hover:underline"
              >
                Read the blog →
              </Link>
            </Reveal>

            {/* FoxStocks */}
            <Reveal className={`${cardClassName} p-6`}>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                <ChartSpline className="inline-block text-red-300 mr-1" /> Stock prediction
              </h3>
              <p className="text-gray-700 dark:text-gray-400 mb-4">{"An LSTM in PyTorch combined with sentiment from the day's Bloomberg articles to predict price movements. I wrote the scrapers for historical price data and used it to train and iterate on the model."}</p>
              <Link
                href="https://github.com/MSU-AI/investment-ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1272CC] dark:text-[#9379cc] hover:underline"
              >
                GitHub →
              </Link>
            </Reveal>

            {/* Music AI */}
            <Reveal className={`${cardClassName} p-6`}>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                <Music className="inline-block text-blue-400 mr-1" /> Music assistant
              </h3>
              <p className="text-gray-700 dark:text-gray-400 mb-4">{"A stripped-down digital audio workstation that turns humming and beatboxing into notes you can edit and play back. Still in progress."}</p>
            </Reveal>

            {/* Witchpaw */}
            <Reveal className={`${cardClassName} p-6`}>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                <WandSparkles className="inline-block text-green-600 mr-1" /> Witchpaw
              </h3>
              <p className="text-gray-700 dark:text-gray-400 mb-4">{"A Unity game about a raccoon wizard, with Soulslike influences. It isn't public yet; smaller games I've made are on itch.io."}</p>
              <Link
                href="https://seaharpy.itch.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1272CC] dark:text-[#9379cc] hover:underline"
              >
                itch.io →
              </Link>
            </Reveal>
          </div>
        </section>

        {/* Skills */}
        <section className="w-full px-6 pb-8 md:pb-10">
          <Reveal className="mx-auto flex max-w-4xl flex-col items-center gap-4 text-center">
            <RevealText as="h2" className="text-3xl font-bold text-gray-900 dark:text-white">{"Tools"}</RevealText>
            <ul className="mt-2 grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {skills.map((proj) => (
                <li
                  key={proj.subscript}
                  className={`${cardClassName} px-4 py-3 transition-transform hover:scale-110`}
                >
                  <ProjectIcon project_props={proj} />
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Contact */}
        <section className="w-full px-6 pb-8">
          <Reveal className={`mx-auto w-full max-w-4xl p-6 sm:p-8 text-center ${panelClassName}`} style={panelGridStyle}>
            <AmbientGlow className="-top-16 -left-20 h-64 w-64" duration="20s" />

            <div className="relative flex flex-col items-center gap-3">
              <RevealText as="h2" className="text-2xl font-bold text-gray-900 dark:text-white">{"Contact"}</RevealText>
              <RevealText as="p" className="max-w-2xl text-sm text-gray-700 dark:text-gray-300">{"I'm open to contract work. Email is the best way to reach me."}</RevealText>

              <div className="flex flex-wrap justify-center items-center gap-3">
                <a
                  href={`mailto:${environment.person_email}`}
                  className="px-4 py-1.5 text-sm font-medium rounded-full border border-[#1272CC]/60 dark:border-[#9379cc]/60 text-[#1272CC] dark:text-[#9379cc] hover:bg-[#1272CC]/10 dark:hover:bg-[#9379cc]/15 transition-colors"
                >
                  Email me
                </a>
                <Link
                  href="https://github.com/steve-spence"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="relative h-7 w-7 hover:scale-110 transition-transform"
                >
                  <Image className="select-none" fill src="/icons/github-logo.svg" alt="" />
                </Link>
                <Link
                  href="https://linkedin.com/in/stevenallenspencer"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="relative h-7 w-7 hover:scale-110 transition-transform"
                >
                  <Image className="select-none" fill src="/icons/linkedin-logo.svg" alt="" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </>
  );
}
