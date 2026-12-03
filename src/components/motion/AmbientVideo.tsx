"use client";

import { useEffect, useRef } from "react";

/**
 * A muted, looping mood video laid behind a section (warm light and haze, never product shots).
 * Sits under a tint so text keeps its contrast, plays only while on screen, and shows the still
 * poster instead for people who prefer reduced motion.
 */
export default function AmbientVideo({
  base,
  opacity = 0.35,
  className = "",
}: {
  /** path without extension, e.g. "/video/order-mood"; expects .webm, .mp4 and -poster.jpg */
  base: string;
  opacity?: number;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), {
      rootMargin: "200px 0px",
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ background: `url("${base}-poster.jpg") center / cover`, opacity }}
    >
      <video
        ref={ref}
        className="h-full w-full object-cover motion-reduce:hidden"
        muted
        loop
        playsInline
        preload="metadata"
        poster={`${base}-poster.jpg`}
        tabIndex={-1}
      >
        <source src={`${base}.webm`} type="video/webm" />
        <source src={`${base}.mp4`} type="video/mp4" />
      </video>
    </div>
  );
}
