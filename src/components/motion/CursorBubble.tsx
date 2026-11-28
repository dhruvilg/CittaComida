"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";

/** A small crimson bubble that follows the pointer over anything marked data-cursor="Label". */
export default function CursorBubble() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("View");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!fine.matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
    let shown = false;
    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      if (target && !shown) {
        setLabel(target.dataset.cursor || "View");
        gsap.to(el, { scale: 1, autoAlpha: 1, duration: 0.3, ease: "back.out(2)" });
        shown = true;
      } else if (!target && shown) {
        gsap.to(el, { scale: 0.2, autoAlpha: 0, duration: 0.25 });
        shown = false;
      } else if (target && target.dataset.cursor !== undefined) {
        setLabel(target.dataset.cursor || "View");
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] -ml-11 -mt-11 flex h-22 w-22 scale-[0.2] items-center justify-center rounded-full bg-crimson text-[14px] font-semibold text-cream opacity-0 invisible"
    >
      {label}
    </div>
  );
}
