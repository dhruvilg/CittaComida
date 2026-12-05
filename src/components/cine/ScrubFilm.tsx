"use client";

import { useEffect, useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/motion";

export type FilmManifest = { count: number; width: number; height: number };

const LINES = ["Real couverture.", "With its own cocoa butter.", "Never compound chocolate."];
const pad = (i: number) => String(i + 1).padStart(4, "0");

/**
 * A short film played by the scroll: molten ganache folds over itself as you scroll down and runs back
 * as you scroll up. The section holds still (sticky) for two and a half screens of scrolling; the film's frames are
 * painted on a canvas (smooth on phones, unlike seeking a video), and three lines rise one after the
 * other. Frames load lightly first and fill in. Without scripts, or with reduced motion, it is the
 * first frame with all three lines.
 */
export default function ScrubFilm({ base, film }: { base: string; film: FilmManifest }) {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);

  // frames: load a sparse set first, then fill in; paint the nearest frame that has arrived
  useEffect(() => {
    const canvas = cv.current;
    const sec = root.current;
    if (!canvas || !sec || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d")!;
    const size = window.innerWidth < 768 ? "sm" : "lg";
    const n = film.count;
    const frames: (HTMLImageElement | null)[] = Array(n).fill(null);
    let shown = -1;
    let cur = 0;
    let raf = 0;
    let started = false;
    let alive = true;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio, size === "sm" ? 1.5 : 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      shown = -1;
    };
    const paint = (i: number) => {
      let k = i;
      for (let d = 0; d < n; d++) {
        if (frames[i - d]) {
          k = i - d;
          break;
        }
        if (frames[i + d]) {
          k = i + d;
          break;
        }
      }
      const im = frames[k];
      if (!im || k === shown) return;
      const W = canvas.width,
        H = canvas.height;
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      const w = im.naturalWidth * s,
        h = im.naturalHeight * s;
      ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      shown = k;
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      cur += (progress.current - cur) * 0.18;
      paint(Math.round(cur * (n - 1)));
    };
    const load = async () => {
      // every 8th frame, then every 4th, every 2nd, then the rest
      for (const step of [8, 4, 2, 1]) {
        for (let i = 0; i < n && alive; i += step) {
          if (frames[i]) continue;
          const im = new Image();
          im.decoding = "async";
          im.src = `${base}/${size}/${pad(i)}.webp`;
          try {
            await im.decode();
            frames[i] = im;
            if (Math.abs(i - Math.round(cur * (n - 1))) <= step) shown = -1;
          } catch {}
        }
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    // start loading as the section comes near; paint only while it is on screen
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!started) {
            started = true;
            load();
          }
          if (!raf) raf = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(sec);
    return () => {
      alive = false;
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [base, film.count]);

  // the lock, the scroll clock, and the three lines
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ any: MQ.desktop, m: MQ.mobile }, () => {
        const q = gsap.utils.selector(root);
        gsap.set(q(".sf-canvas"), { autoAlpha: 1 });
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              progress.current = self.progress;
            },
          },
        });
        const lines = q(".sf-line");
        gsap.set(lines, { yPercent: 110, autoAlpha: 1 });
        tl.to({}, { duration: 0.12 });
        lines.forEach((l, i) => {
          tl.to(l, { yPercent: 0, duration: 0.14 }, 0.12 + i * 0.28);
          if (i > 0) tl.to(lines[i - 1], { opacity: 0.4, duration: 0.14 }, 0.12 + i * 0.28);
        });
        tl.to({}, { duration: 0.2 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="couverture" aria-labelledby="sf-title" className="relative h-[350lvh] bg-cocoa text-cream motion-reduce:h-auto">
      <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden supports-[height:100lvh]:h-[100lvh] motion-reduce:relative motion-reduce:h-auto motion-reduce:min-h-[80svh]">
        {/* first frame, always there underneath */}
        <img
          src={`${base}/poster.jpg`}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          width={film.width}
          height={film.height}
          loading="lazy"
        />
        <canvas ref={cv} aria-hidden="true" className="sf-canvas invisible absolute inset-0 h-full w-full" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgba(42,26,20,0.85),rgba(42,26,20,0.25)_55%,rgba(42,26,20,0.1))] md:bg-[linear-gradient(to_right,rgba(42,26,20,0.85),rgba(42,26,20,0.35)_55%,transparent)]"
        />

        <div className="wrap relative flex h-full flex-col justify-end pb-[calc(100lvh-100svh+5rem)] md:justify-center md:pb-0 motion-reduce:py-24">
          <h2 id="sf-title" className="text-[14px] font-semibold uppercase tracking-[0.24em] text-gold">
            What goes in instead
          </h2>
          <p className="font-display mt-4 text-[clamp(2.6rem,6.4vw,6rem)] leading-[0.98]">
            {LINES.map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.08em]">
                <span className={`sf-line block ${i === 1 ? "font-display-italic text-[#f2c9a8]" : ""}`}>{l}</span>
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
