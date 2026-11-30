"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap } from "@/lib/motion";

declare global {
  interface Window {
    __ccOpened?: boolean;
  }
}

/** Tells the page the curtain is up, so the hero can make its entrance. */
export function openStage() {
  if (typeof window === "undefined" || window.__ccOpened) return;
  window.__ccOpened = true;
  window.dispatchEvent(new Event("cc:open"));
}

const LETTERS = "CITTA COMIDA".split("");

/**
 * The opening: a crimson curtain, the gold hibiscus draws itself, the name writes in letter by
 * letter, then the curtain splits and lifts and the hero builds in. Plays in full on the first
 * visit of a session and briefly after that. Without JavaScript it fades away on its own after
 * three seconds (CSS), and with reduced motion it never shows.
 */
export default function Curtain() {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.display = "none";
      openStage();
      return;
    }
    let seen = false;
    try {
      seen = sessionStorage.getItem("cc-curtain") === "1";
      sessionStorage.setItem("cc-curtain", "1");
    } catch {}

    el.style.animation = "none"; // JS is here: the timeline below runs the show
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    const q = gsap.utils.selector(el);
    const path = q(".cur-flower path");
    path.forEach((p) => {
      const len = (p as unknown as SVGPathElement).getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    const speed = seen ? 0.45 : 1;
    const done = () => {
      document.documentElement.style.overflow = "";
      lenis?.start();
      el.style.display = "none";
    };
    const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: done });
    tl.to(path, { strokeDashoffset: 0, duration: 1.3 * speed, ease: "power2.inOut", stagger: 0.06 * speed })
      .from(q(".cur-flower"), { scale: 0.8, rotate: -25, duration: 1.4 * speed }, 0)
      .from(q(".cur-letter"), { yPercent: 120, opacity: 0, duration: 0.7 * speed, stagger: 0.04 * speed }, 0.55 * speed)
      .from(q(".cur-tag"), { y: 14, opacity: 0, duration: 0.6 * speed }, 1.1 * speed)
      .to(q(".cur-inner"), { y: -30, opacity: 0, duration: 0.45 * speed, ease: "power2.in" }, 1.75 * speed)
      .call(openStage, undefined, 1.95 * speed)
      .to(q(".cur-top"), { yPercent: -100, duration: 1.05, ease: "expo.inOut" }, 1.95 * speed)
      .to(q(".cur-bottom"), { yPercent: 100, duration: 1.05, ease: "expo.inOut" }, 1.95 * speed)
      .to(q(".cur-seam"), { scaleX: 0, opacity: 0, duration: 0.5 }, 1.95 * speed);

    return () => {
      tl.kill();
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [lenis]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="curtain fixed inset-0 z-[100] motion-reduce:hidden"
      style={{ animation: "curtain-auto 0.6s ease 3s forwards" }}
    >
      <div className="cur-top absolute inset-x-0 top-0 h-1/2 bg-crimson" />
      <div className="cur-bottom absolute inset-x-0 bottom-0 h-1/2 bg-crimson" />
      <div className="cur-seam absolute inset-x-0 top-1/2 h-px bg-gold/50" />
      <div className="cur-inner absolute inset-0 flex flex-col items-center justify-center text-center">
        <svg viewBox="0 0 100 100" className="cur-flower h-28 w-28 text-gold md:h-36 md:w-36" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} transform={`rotate(${r} 50 50)`} d="M50 50 C 40 38, 36 22, 44 12 C 50 6, 58 10, 58 18 C 58 28, 54 40, 50 50 Z" />
          ))}
          <path d="M50 50 C 58 40, 70 30, 84 20" />
          <path d="M84 20 l 3 -3 M 82 17 l 3 -1 M 86 23 l 2 2" />
        </svg>
        <p className="mt-6 flex overflow-hidden text-[clamp(20px,4.6vw,34px)] font-semibold tracking-[0.32em] text-cream">
          {LETTERS.map((l, i) => (
            <span key={i} className="cur-letter inline-block">
              {l === " " ? " " : l}
            </span>
          ))}
        </p>
        <p className="cur-tag font-display-italic mt-3 text-[clamp(18px,3vw,24px)] text-gold">Food for your mind &amp; soul</p>
      </div>
    </div>
  );
}
