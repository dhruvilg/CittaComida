"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/**
 * The page's one scroll moment, inside its own section: the name's meaning,
 * set large, lights up word by word as the section passes.
 */
const text = "Citta is Sanskrit for mindful. Comida is Spanish for food. Everything that leaves our kitchen is made with that intention.";
const words = text.split(" ");
const accent = new Set(["Citta", "Comida", "mindful.", "food."]);

function Word({ word, i, progress, still }: { word: string; i: number; progress: MotionValue<number>; still: boolean }) {
  const start = i / words.length;
  const end = start + 1 / words.length;
  const opacity = useTransform(progress, [start, end], [0.22, 1]);
  return (
    <motion.span style={{ opacity: still ? 1 : opacity }} className={accent.has(word) ? "font-display-italic text-gold" : undefined}>
      {word}{" "}
    </motion.span>
  );
}

export default function Meaning() {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });

  return (
    <section aria-labelledby="meaning-title" className="bg-crimson py-24 text-cream md:py-36">
      <div className="wrap">
        <h2 id="meaning-title" className="eyebrow !text-cream/80">
          What the name means
        </h2>
        <p ref={ref} className="font-display mt-6 max-w-5xl text-[clamp(2.4rem,5.6vw,5.4rem)] leading-[1.02]">
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">
            {words.map((w, i) => (
              <Word key={i} word={w} i={i} progress={scrollYProgress} still={still} />
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
