"use client";

import { useRef } from "react";
import { products } from "@/data/products";
import { sized } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";

const frames = products.filter((p) => p.imageAlt).map((p) => ({ src: p.imageAlt!, name: p.name }));
const rowA = frames.filter((_, i) => i % 2 === 0);
const rowB = frames.filter((_, i) => i % 2 === 1);

const facts = [
  { v: 2020, from: 1990, l: "first bakes, August" },
  { v: 13, from: 0, l: "people in the kitchen" },
  { v: 2023, from: 1990, l: "into our Andheri cloud bakery" },
];

function Strip({ items, cls }: { items: { src: string; name: string }[]; cls: string }) {
  return (
    <div className={`${cls} flex w-max gap-0 bg-crimson-deep py-5`} aria-hidden="true">
      {[...items, ...items].map((f, i) => (
        <div key={i} className="relative mx-1.5 shrink-0">
          {/* sprocket holes, like real film */}
          <div className="absolute -top-4 inset-x-0 flex justify-around">
            {Array.from({ length: 6 }).map((_, k) => (
              <span key={k} className="h-2 w-3 rounded-[2px] bg-cream/20" />
            ))}
          </div>
          <img src={sized(f.src, 500)} alt="" loading="lazy" className="h-[clamp(150px,26vh,260px)] w-auto rounded-[3px] object-cover lg:sepia-[.15]" style={{ aspectRatio: "4 / 5" }} />
          <div className="absolute -bottom-4 inset-x-0 flex justify-around">
            {Array.from({ length: 6 }).map((_, k) => (
              <span key={k} className="h-2 w-3 rounded-[2px] bg-cream/20" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Our kitchen: two strips of film run in opposite directions as you scroll past the story. */
export default function FilmStrip() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ d: MQ.desktop, m: MQ.mobile }, () => {
        const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.5 };
        gsap.fromTo(".strip-a", { xPercent: 0 }, { xPercent: -35, ease: "none", scrollTrigger: st });
        gsap.fromTo(".strip-b", { xPercent: -40 }, { xPercent: -5, ease: "none", scrollTrigger: st });
        gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
          const obj = { v: Number(el.dataset.from) };
          gsap.to(obj, {
            v: Number(el.dataset.to),
            duration: 1.8,
            ease: "power3.out",
            onUpdate: () => (el.textContent = String(Math.round(obj.v))),
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });
        gsap.from(".story-line", { yPercent: 100, duration: 1.1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".story-h", start: "top 80%", once: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="kitchen" aria-labelledby="kitchen-title" className="relative overflow-hidden bg-cream py-20 text-cocoa md:py-28">
      <div className="-rotate-2 scale-105">
        <Strip items={rowA} cls="strip-a" />
      </div>

      <div className="wrap relative my-16 grid grid-cols-1 gap-10 md:my-20 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-[14px] font-semibold uppercase tracking-[0.24em] text-crimson">Our kitchen</p>
          <h2 id="kitchen-title" className="story-h font-display mt-3 text-[clamp(2.8rem,5.6vw,5.4rem)] leading-[0.92]">
            <span className="block overflow-hidden pb-[0.05em]">
              <span className="story-line block">A women-led kitchen</span>
            </span>
            <span className="block overflow-hidden pb-[0.05em]">
              <span className="story-line font-display-italic block text-crimson">that started with</span>
            </span>
            <span className="block overflow-hidden pb-[0.05em]">
              <span className="story-line block">cookies for friends.</span>
            </span>
          </h2>
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:pt-10">
          <p className="text-[17px] leading-relaxed text-cocoa/75">
            Our founder Manasvvi came home to Mumbai from business school in Nottingham and started baking for the people she loved:
            cookies, cakes, endless trials. In August 2020 that became Citta Comida, healthier bakes for everyone else.
          </p>
          <p className="mt-4 text-[17px] leading-relaxed text-cocoa/75">
            Since moving into our cloud bakery in 2023, we&apos;ve built a menu that meets different nutrition needs without forgetting a real
            budget. We ask for feedback constantly, and we act on it.
          </p>
          <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-cocoa/15 pt-6">
            {facts.map((f) => (
              <div key={f.l}>
                <dt className="sr-only">{f.l}</dt>
                <dd className="font-display text-[clamp(2.4rem,4vw,3.4rem)] leading-none text-crimson tabular-nums">
                  <span className="count" data-to={f.v} data-from={f.from}>
                    {f.v}
                  </span>
                </dd>
                <dd className="mt-2 text-[14px] leading-snug text-cocoa/60">{f.l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="rotate-2 scale-105">
        <Strip items={rowB} cls="strip-b" />
      </div>
    </section>
  );
}
