"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/motion";
import CursorBubble from "./CursorBubble";

function SyncScrollTrigger() {
  useLenis(ScrollTrigger.update);
  return null;
}

/** Buttons lean towards the pointer on desktop. Event delegation, so new buttons just work. */
function useMagneticButtons() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!fine.matches) return;
    let active: HTMLElement | null = null;
    const release = (el: HTMLElement) => gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".btn");
      if (active && active !== el) {
        release(active);
        active = null;
      }
      if (!el) return;
      active = el;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      gsap.to(el, { x: dx * 0.25, y: dy * 0.35, duration: 0.4, ease: "power3.out" });
    };
    const onLeave = () => active && release(active);
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);
}

export default function SmoothScroll({ children, startAtTop = false }: { children: ReactNode; startAtTop?: boolean }) {
  const lenisRef = useRef<LenisRef>(null);
  useMagneticButtons();

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    // a new page starts at the top, whatever the last page's scroll triggers remembered
    const toTop = () => {
      window.scrollTo(0, 0);
      lenisRef.current?.lenis?.scrollTo(0, { immediate: true, force: true });
    };
    let timers: number[] = [];
    if (startAtTop) {
      ScrollTrigger.clearScrollMemory("manual");
      toTop();
      timers = [30, 120, 300].map((t) => window.setTimeout(toTop, t));
      ScrollTrigger.addEventListener("refresh", toTop);
      timers.push(window.setTimeout(() => ScrollTrigger.removeEventListener("refresh", toTop), 1200));
    }
    // fonts change line heights: re-measure every trigger once they're in
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      gsap.ticker.remove(update);
      timers.forEach(clearTimeout);
      ScrollTrigger.removeEventListener("refresh", toTop);
    };
  }, [startAtTop]);

  return (
    <ReactLenis root options={{ autoRaf: false, anchors: { offset: -68 }, lerp: 0.11 }} ref={lenisRef}>
      <SyncScrollTrigger />
      {children}
      <CursorBubble />
    </ReactLenis>
  );
}
