"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { sized } from "@/lib/site";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import type { CakeScene, LabelKey } from "./scene";
import { ArrowIcon } from "../icons";

const df = products.find((p) => p.slug === "black-dark-forest")!;

const LABELS: Record<LabelKey, { name: string; note: string; short?: string }> = {
  ganache: { name: "Couverture ganache", note: "Real cocoa butter, never compound" },
  chantilly: { name: "Vanilla chantilly", note: "Whipped dairy cream, vanilla bean" },
  compote: { name: "Sour-cherry compote", note: "Tart cherries, cooked into a compote" },
  sponge: { name: "“Infinite” chocolate sponge", short: "Chocolate sponge", note: "Whole wheat, flax seed, no eggs" },
};

/**
 * The Dark Forest in 3D. The section pins; scrolling turns the cake, lifts the ganache
 * shell, separates the layers with a label on each, and puts it back together.
 * three.js loads only when the section is close. No WebGL: the photograph.
 */
export default function CakeSection() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<Partial<Record<LabelKey, HTMLDivElement | null>>>({});
  const sceneRef = useRef<CakeScene | null>(null);
  const progress = useRef(0);
  const dirty = useRef(true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  // load three.js and build the scene once the section is near
  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let raf = 0;
    let visible = false;
    let disposed = false;

    const drawLabels = () => {
      const s = sceneRef.current;
      if (!s) return;
      s.labels().forEach((l) => {
        const node = labelRefs.current[l.key];
        if (!node) return;
        node.style.transform = `translate3d(${Math.round(l.x)}px, ${Math.round(l.y)}px, 0) translateY(-50%)`;
        // never run past the edge: wrap into the space that's left
        node.style.maxWidth = `${Math.max(90, Math.round((canvas.current?.clientWidth ?? 0) - l.x - 12))}px`;
        node.style.opacity = String(l.opacity);
      });
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const s = sceneRef.current;
      if (!s || !visible || !dirty.current) return;
      dirty.current = false;
      s.update(progress.current);
      s.render();
      drawLabels();
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) dirty.current = true;
        if (e.isIntersecting && !sceneRef.current && !disposed) {
          import("./scene")
            .then(({ createCakeScene }) => {
              if (disposed) return;
              try {
                sceneRef.current = createCakeScene(cv, { mobile: window.innerWidth < 768 });
                const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                if (still) progress.current = 0.55;
                dirty.current = true;
                setReady(true);
              } catch {
                setFailed(true);
              }
            })
            .catch(() => setFailed(true));
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);

    const onResize = () => {
      sceneRef.current?.resize();
      dirty.current = true;
    };
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // scroll drives progress; the pin exists from the start so the page never jumps
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: desktop ? "+=260%" : "+=200%",
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            progress.current = self.progress;
            dirty.current = true;
          },
        });
        gsap.from(".cake-copy > *", {
          y: 30,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="cake-title"
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_62%_55%,#fffaf2_0%,#f3eadb_62%,#eadcc6_100%)] lg:h-[100svh] max-lg:flex max-lg:h-[100svh] max-lg:flex-col max-lg:pt-[68px]"
    >
      <div className="wrap relative z-10 grid h-full grid-cols-1 lg:grid-cols-12 lg:items-center lg:pt-[68px] max-lg:contents">
        <div className="cake-copy lg:col-span-4 max-lg:order-2 max-lg:px-5 max-lg:pb-28 max-lg:pt-2 md:max-lg:pb-10 md:max-lg:px-10">
          <p className="eyebrow">Signature bake</p>
          <h2 id="cake-title" className="font-display mt-2 text-[clamp(2.4rem,4.6vw,4.6rem)] leading-[0.96] text-cocoa">
            Inside our Dark Forest.
          </h2>
          <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-cocoa-soft max-lg:hidden md:text-[17px]">
            Four layers and not one egg: the sponge we cracked after an eternity of trials, sour-cherry compote, vanilla
            chantilly and real couverture. Keep scrolling to take it apart.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4 lg:mt-7">
            <Link href={`/bakes/${df.slug}`} className="btn btn-solid">
              Order the Dark Forest
              <ArrowIcon className="h-4 w-4" />
            </Link>
            <span className="text-[15px] font-medium text-cocoa-soft">{df.price}</span>
          </div>
        </div>

        <div className="relative h-full min-h-0 lg:col-span-8 max-lg:order-1 max-lg:flex-1">
          {failed ? (
            <img src={sized(df.image, 1200)} alt={df.name} className="absolute inset-0 h-full w-full object-contain p-6" />
          ) : (
            <>
              <canvas
                ref={canvas}
                role="img"
                aria-label="A Dark Forest cake turning, its layers separating: chocolate sponge, sour-cherry compote, vanilla chantilly and couverture ganache"
                className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {(Object.keys(LABELS) as LabelKey[]).map((k) => (
                  <div
                    key={k}
                    ref={(n) => {
                      labelRefs.current[k] = n;
                    }}
                    className="absolute left-0 top-0 flex items-center gap-3 opacity-0 will-change-transform"
                  >
                    <span className="h-px w-[clamp(18px,4vw,56px)] bg-cocoa/40" />
                    <span className="min-w-0 leading-tight lg:whitespace-nowrap">
                      <span className={`block text-[clamp(13px,1.3vw,17px)] font-semibold text-cocoa ${LABELS[k].short ? "max-sm:hidden" : ""}`}>{LABELS[k].name}</span>
                      {LABELS[k].short && <span className="block text-[13px] font-semibold text-cocoa sm:hidden">{LABELS[k].short}</span>}
                      <span className="block text-[clamp(11px,1vw,14px)] text-cocoa-soft max-sm:hidden">{LABELS[k].note}</span>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {/* screen readers get the layers as text */}
      <ul className="sr-only">
        {(Object.keys(LABELS) as LabelKey[]).map((k) => (
          <li key={k}>
            {LABELS[k].name}: {LABELS[k].note}
          </li>
        ))}
      </ul>
    </section>
  );
}
