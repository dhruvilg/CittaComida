"use client";

import { useRef } from "react";
import { products } from "@/data/products";
import { sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";

const bySlug = (s: string) => products.find((p) => p.slug === s)!;
const pesto = bySlug("pesto-pinwheels");
const garlic = bySlug("korean-garlic-bun");
const babka = bySlug("babka");
const choc = bySlug("chocolate-cheesecake");

const stack = [
  { src: pesto.imageAlt ?? pesto.image, alt: `${pesto.name}, torn open to show the pesto swirl` },
  { src: garlic.imageAlt ?? garlic.image, alt: garlic.name },
  { src: babka.image, alt: babka.name },
  { src: choc.imageAlt ?? choc.image, alt: choc.name },
];

const facts = [
  { v: 2020, from: 1990, l: "first bakes, August" },
  { v: 13, from: 0, l: "people in the kitchen" },
  { v: 2023, from: 1990, l: "into our Andheri cloud bakery" },
];

/** Photos pile up like bakery boxes as you scroll; the numbers count up. */
export default function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, () => {
        const cards = q(".stack-card");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.fromTo(card.querySelector(".stack-inner"), { scale: 1, filter: "brightness(1)" }, {
            scale: 0.9,
            filter: "brightness(0.82)",
            ease: "none",
            scrollTrigger: { trigger: next, start: "top 85%", end: "top 25%", scrub: true },
          });
        });
        q(".count").forEach((el) => {
          const to = Number(el.dataset.to);
          const obj = { v: Number(el.dataset.from) };
          gsap.to(obj, {
            v: to,
            duration: 1.6,
            ease: "power3.out",
            onUpdate: () => (el.textContent = String(Math.round(obj.v))),
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });
        gsap.from(q(".story-copy > *"), {
          y: 36,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: q(".story-copy")[0], start: "top 75%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="story" ref={root} className="bg-cream py-20 md:py-28">
      <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="story-copy lg:sticky lg:top-[120px]">
            <p className="eyebrow">Our kitchen</p>
            <h2 className="font-display mt-3 text-[clamp(2.6rem,4.6vw,4.4rem)] leading-[0.98] text-cocoa">
              A women-led kitchen of thirteen, started with cookies for friends.
            </h2>
            <p className="mt-7 text-[17px] leading-relaxed text-cocoa-soft">
              Our founder Manasvvi came home to Mumbai from business school in Nottingham and started baking for the people she
              loved: cookies, cakes, endless trials. In August 2020 that became Citta Comida, healthier bakes for everyone else.
            </p>
            <p className="mt-4 text-[17px] leading-relaxed text-cocoa-soft">
              Since moving into our cloud bakery in 2023, we&apos;ve built a menu that meets different nutrition needs without
              forgetting a real budget. We ask for feedback constantly, and we act on it.
            </p>
            <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-line pt-6">
              {facts.map((f) => (
                <div key={f.l}>
                  <dt className="sr-only">{f.l}</dt>
                  <dd className="font-display text-[clamp(2.6rem,4vw,3.4rem)] leading-none text-crimson tabular-nums">
                    <span className="count" data-to={f.v} data-from={f.from}>
                      {f.v}
                    </span>
                  </dd>
                  <dd className="mt-2 text-[14px] leading-snug text-cocoa-soft">{f.l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {stack.map((s, i) => (
            <div
              key={s.src}
              className="stack-card sticky mb-[8vh] last:mb-0"
              style={{ top: `calc(${84 + i * 18}px + 2vh)` }}
            >
              <div className="stack-inner photo aspect-[4/3] origin-top shadow-[0_30px_60px_-30px_rgba(42,26,20,0.45)] lg:aspect-[5/4]">
                <img
                  src={sized(s.src, 1200)}
                  srcSet={srcSet(s.src, [600, 900, 1300])}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  alt={s.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
