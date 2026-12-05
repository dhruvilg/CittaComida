"use client";

import { useRef } from "react";
import { products } from "@/data/products";
import { sized } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { usePredecode } from "@/lib/predecode";

const by = (s: string) => products.find((p) => p.slug === s)!;
const RULES = [
  { out: "Refined sugar", inn: "Jaggery, raw sugar and fruit do the sweetening.", p: by("banana-walnut-tea-cake") },
  { out: "Maida", inn: "Whole wheat and our own gluten-free blends.", p: by("sandwich-loaf") },
  { out: "Eggs", inn: "Every bake, every day. Vegan, gluten-free and keto options too.", p: by("lemon-raspberry-cheesecake") },
  { out: "Compound chocolate", inn: "Only real couverture, with its cocoa butter.", p: by("see-salt-cookies") },
];

/**
 * What we leave out. The section pins; each word arrives huge, a hand-drawn line scribbles through it,
 * and what we use instead rises underneath, over a photo of a bake that proves it.
 */
export default function Inside() {
  const root = useRef<HTMLElement>(null);
  usePredecode(root, ".in-bg img");

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ d: MQ.desktop, m: MQ.mobile }, () => {
        const scenes = q(".in-scene");
        const bgs = q(".in-bg");
        scenes.forEach((s, i) => {
          s.querySelectorAll("path").forEach((path) => {
            const len = path.getTotalLength();
            gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          });
          if (i > 0) gsap.set(s, { autoAlpha: 0 });
          if (i > 0) gsap.set(bgs[i], { autoAlpha: 0 });
          gsap.set(s.querySelector(".in-new"), { y: 30, autoAlpha: 0 });
        });
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
        });
        scenes.forEach((s, i) => {
          if (i > 0) {
            tl.to(scenes[i - 1], { autoAlpha: 0, y: -40, duration: 0.3 })
              .to(bgs[i - 1], { autoAlpha: 0, duration: 0.4 }, "<")
              .fromTo(s, { y: 60 }, { y: 0, autoAlpha: 1, duration: 0.4 }, "<0.1")
              .to(bgs[i], { autoAlpha: 1, duration: 0.4 }, "<");
          }
          tl.fromTo(s.querySelector(".in-old"), { scale: 1.08 }, { scale: 1, duration: 0.5 }, "<")
            .to(s.querySelectorAll("path"), { strokeDashoffset: 0, duration: 0.5, stagger: 0.15, ease: "power1.in" })
            .to(s.querySelector(".in-old"), { color: "rgba(42,26,20,0.3)", duration: 0.2 }, "<0.3")
            .to(s.querySelector(".in-new"), { y: 0, autoAlpha: 1, duration: 0.35 })
            .to({}, { duration: 0.5 });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="inside" aria-labelledby="inside-title" className="relative h-[440lvh] bg-paper text-cocoa motion-reduce:h-auto">
      {/* tall section, sticky stage: the browser holds it still while the scroll drives the four rules */}
      <div className="in-sticky sticky top-0 h-[100svh] min-h-[600px] overflow-hidden supports-[height:100lvh]:h-[100lvh] motion-reduce:relative motion-reduce:h-auto">
        {RULES.map((r, i) => (
          <div key={r.out} aria-hidden="true" className={`in-bg absolute inset-0 motion-reduce:hidden ${i === 0 ? "" : ""}`}>
            <img src={sized(r.p.image, 1400)} alt="" className="h-full w-full object-cover opacity-50" loading="lazy" />
            <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_50%,rgba(243,234,219,0.55),rgba(243,234,219,0.97))]" />
          </div>
        ))}
        <div className="relative flex h-full flex-col justify-center pt-[68px] motion-reduce:py-24">
          <h2 id="inside-title" className="wrap text-[14px] font-semibold uppercase tracking-[0.24em] text-crimson">
            What we leave out
          </h2>
          <div className="relative mt-6 min-h-[50svh] motion-reduce:min-h-0">
            {RULES.map((r) => (
              <div key={r.out} className="in-scene absolute inset-x-0 top-0 motion-reduce:relative motion-reduce:mb-14">
                <div className="wrap">
                  <p className="in-old font-display relative text-[clamp(3.6rem,15vw,11rem)] leading-[0.92]">
                    <span className="sr-only">No </span>
                    {r.out.split(" ").map((w) => (
                      <span key={w} className="relative mr-[0.2em] inline-block whitespace-nowrap">
                        {w}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 600 60"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute left-[-4%] top-[46%] h-[0.3em] w-[108%] overflow-visible"
                        >
                          <path
                            d="M4 34 C 90 18, 160 46, 250 30 S 420 14, 500 34 S 580 40, 596 22"
                            fill="none"
                            stroke="#b23a3a"
                            strokeWidth="10"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      </span>
                    ))}
                  </p>
                  <p className="in-new mt-4 max-w-2xl text-[clamp(1.3rem,2.4vw,2.1rem)] leading-snug text-cocoa">
                    <span className="text-crimson">Instead → </span>
                    {r.inn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
