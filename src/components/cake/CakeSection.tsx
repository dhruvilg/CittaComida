"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { ArrowIcon } from "../icons";

const df = products.find((p) => p.slug === "black-dark-forest")!;
// the close-up of the real cake: 700 x 1048
const PHOTO = df.imageAlt ?? df.image;
const RATIO = 1048 / 700;

/** Points on the real photograph, as fractions of its width and height. */
const STOPS = [
  { key: "compote", x: 0.55, y: 0.46, s: 2.1, name: "Sour-cherry compote", note: "On top and between every layer" },
  { key: "chantilly", x: 0.84, y: 0.53, s: 2.2, name: "Vanilla chantilly", note: "Whipped dairy cream with vanilla bean" },
  { key: "ganache", x: 0.6, y: 0.75, s: 2, name: "Couverture ganache", note: "Real cocoa butter, never compound" },
  { key: "sponge", x: 0.3, y: 0.72, s: 1.8, name: "Inside: “infinite” chocolate sponge", note: "Whole wheat and flax seed, no eggs" },
] as const;

/**
 * The real Dark Forest, up close. The section pins; scrolling glides a camera across the
 * photograph from the cherries to the chantilly, the ganache and the sponge inside, each with
 * its label, then pulls back to the whole cake. Reduced motion: the photo with every label.
 */
export default function CakeSection() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const [step, setStep] = useState(-1);
  const stepRef = useRef(-1);

  useGSAP(
    () => {
      const f = frame.current!;
      const ph = photo.current!;

      // where the photo must sit so (px, py) is centred at scale s, kept covering the frame
      // a label to the right of its point puts the point left of centre, and the other way round
      const view = (px: number, py: number, s: number, anchor = 0.5) => {
        const fw = f.clientWidth;
        const fh = f.clientHeight;
        const W = fw * s;
        const H = fw * RATIO * s;
        const x = gsap.utils.clamp(fw - W, 0, fw * anchor - px * W);
        const y = gsap.utils.clamp(Math.min(0, fh - H), Math.max(0, fh - H), fh / 2 - py * H);
        return { x, y, s };
      };
      const full = () => view(0.5, 0.56, 1);

      const cam = { x: 0, y: 0, s: 1 };
      const vis = STOPS.map(() => ({ o: 0 }));
      const dots = { o: 0 };
      const apply = () => {
        const fw = f.clientWidth;
        gsap.set(ph, { x: cam.x, y: cam.y, scale: cam.s, transformOrigin: "0 0" });
        STOPS.forEach((st, i) => {
          const el = labels.current[i];
          if (!el) return;
          const lx = cam.x + st.x * fw * cam.s;
          const ly = cam.y + st.y * fw * RATIO * cam.s;
          el.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
          const text = el.querySelector<HTMLElement>(".lbl-text");
          const dot = el.querySelector<HTMLElement>(".lbl-dot");
          if (text) text.style.opacity = String(vis[i].o);
          if (dot) dot.style.opacity = String(Math.max(vis[i].o, dots.o));
        });
      };

      const mm = gsap.matchMedia();

      mm.add(MQ.reduce, () => {
        Object.assign(cam, full());
        dots.o = 1;
        apply();
        const onResize = () => {
          Object.assign(cam, full());
          apply();
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
      });

      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        Object.assign(cam, full());
        apply();

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          onUpdate: apply,
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: desktop ? "+=380%" : "+=330%",
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onRefresh: apply,
          },
        });

        const mark = (i: number) => () => {
          if (stepRef.current !== i) {
            stepRef.current = i;
            setStep(i);
          }
        };

        tl.to({}, { duration: 0.35 }); // a beat on the whole cake first
        STOPS.forEach((st, i) => {
          tl.call(mark(i - 1 < 0 ? -1 : i - 1));
          const a = st.x > 0.6 ? 0.64 : 0.36;
          tl.to(cam, { x: () => view(st.x, st.y, st.s, a).x, y: () => view(st.x, st.y, st.s, a).y, s: st.s, duration: 1 });
          if (i > 0) tl.to(vis[i - 1], { o: 0, duration: 0.2 }, "<");
          tl.call(mark(i), undefined, "-=0.4");
          tl.to(vis[i], { o: 1, duration: 0.3 }, "-=0.3").to({}, { duration: 1.2 });
        });
        tl.call(mark(STOPS.length - 1));
        // pull back: the whole cake, every point marked
        tl.to(cam, { x: () => full().x, y: () => full().y, s: 1, duration: 1.1 })
          .to(vis[STOPS.length - 1], { o: 0, duration: 0.25 }, "<")
          .call(mark(-1), undefined, "-=0.5")
          .to(dots, { o: 1, duration: 0.4 }, "-=0.5")
          .to({}, { duration: 0.4 });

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
      className="relative flex h-[100svh] min-h-[620px] flex-col overflow-hidden bg-paper pt-[68px] max-lg:pb-[84px] lg:block motion-reduce:h-auto"
    >
      <div className="wrap grid h-full grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center lg:gap-12 max-lg:flex max-lg:flex-col max-lg:pt-4">
        {/* copy, with the four parts as a list that follows the camera */}
        <div className="cake-copy lg:col-span-5 max-lg:order-2">
          <p className="eyebrow">Signature bake</p>
          <h2 id="cake-title" className="font-display mt-2 text-[clamp(2.2rem,4.6vw,4.6rem)] leading-[0.96] text-cocoa">
            Inside our Dark Forest.
          </h2>
          <ol className="mt-7 hidden border-t border-line lg:block motion-reduce:block">
            {STOPS.map((st, i) => (
              <li
                key={st.key}
                className={`grid grid-cols-[2.5rem_1fr] gap-3 border-b border-line py-3.5 transition-opacity duration-500 ${
                  step === -1 || step === i ? "opacity-100" : "opacity-40"
                }`}
              >
                <span className={`font-display text-3xl leading-none transition-colors duration-500 ${step === i ? "text-crimson" : "text-cocoa/40"}`}>
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[17px] font-semibold text-cocoa">{st.name}</span>
                  <span className="block text-[15px] text-cocoa-soft">{st.note}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap items-center gap-4 lg:mt-8">
            <Link href={`/bakes/${df.slug}`} className="btn btn-solid">
              Order the Dark Forest
              <ArrowIcon className="h-4 w-4" />
            </Link>
            <span className="text-[15px] font-medium text-cocoa-soft">{df.price}</span>
          </div>
        </div>

        {/* the photograph and its camera */}
        <div className="lg:col-span-7 max-lg:order-1 max-lg:min-h-0 max-lg:flex-1">
          <div
            ref={frame}
            className="relative mx-auto h-full w-full overflow-hidden bg-sand lg:aspect-[700/1048] lg:h-[min(calc(100svh-130px),860px)] lg:w-auto motion-reduce:aspect-[700/1048] motion-reduce:h-auto"
          >
            <div ref={photo} className="absolute left-0 top-0 w-full will-change-transform" style={{ aspectRatio: "700 / 1048" }}>
              <img
                src={sized(PHOTO, 1400)}
                srcSet={srcSet(PHOTO, [700, 1000, 1400, 2000])}
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt={`${df.name} up close: sour cherries on top, piped vanilla chantilly, a glossy chocolate ganache coat`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            {STOPS.map((st, i) => {
              const left = st.x > 0.6;
              return (
                <div
                  key={st.key}
                  ref={(n) => {
                    labels.current[i] = n;
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 will-change-transform"
                >
                  <span className="lbl-dot absolute -left-2 -top-2 block h-4 w-4 rounded-full border-2 border-cream bg-crimson opacity-0 shadow-[0_0_0_6px_rgba(251,246,238,0.35)]" />
                  <span className={`lbl-text absolute top-0 flex -translate-y-1/2 items-center gap-2 opacity-0 ${left ? "right-4 flex-row-reverse" : "left-4"}`}>
                    <span className="h-px w-5 bg-cream sm:w-8" />
                    <span className="block w-max max-w-[min(48vw,240px)] rounded-[14px] bg-cream/95 px-3 py-2 shadow-[0_10px_30px_-12px_rgba(42,26,20,0.5)] backdrop-blur">
                      <span className="block text-[13px] font-semibold leading-tight text-cocoa sm:text-[15px]">{st.name}</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-cocoa-soft sm:text-[13px]">{st.note}</span>
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* the parts as text, for screen readers */}
      <ul className="sr-only">
        {STOPS.map((st) => (
          <li key={st.key}>
            {st.name}: {st.note}
          </li>
        ))}
      </ul>
    </section>
  );
}
