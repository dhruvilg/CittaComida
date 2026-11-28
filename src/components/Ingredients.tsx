"use client";

import { useRef } from "react";
import { products } from "@/data/products";
import { sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";

const bySlug = (s: string) => products.find((p) => p.slug === s)!;

const rules = [
  { out: "Refined sugar", in: "Unrefined raw sugar, jaggery and fruit do the sweetening.", p: bySlug("banana-walnut-tea-cake") },
  { out: "Maida", in: "Whole wheat and our own gluten-free blends, chosen for flavour and fibre.", p: bySlug("sandwich-loaf") },
  { out: "Eggs", in: "Every bake is eggless, with vegan, gluten-free and keto options across the menu.", p: bySlug("lemon-raspberry-cheesecake") },
  { out: "Compound chocolate", in: "Real couverture with cocoa butter in every ganache, cookie and spread.", p: bySlug("see-salt-cookies") },
];

/**
 * Desktop: the section pins; a pen line strikes out each ingredient in turn, its
 * replacement lights up, and the photograph beside it changes to a bake that proves it.
 * Phones: each line strikes as it scrolls into view.
 */
export default function Ingredients() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MQ.desktop, () => {
        gsap.set(q(".rule-strike"), { scaleX: 0 });
        gsap.set(q(".rule-in"), { autoAlpha: 0.25 });
        gsap.set(q(".rule-photo").slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=260%", pin: true, scrub: 0.6 },
        });
        rules.forEach((_, i) => {
          const at = i * 1;
          tl.to(q(".rule-strike")[i], { scaleX: 1, duration: 0.45, ease: "power2.inOut" }, at)
            .to(q(".rule-out")[i], { color: "var(--crimson)", duration: 0.2 }, at + 0.1)
            .to(q(".rule-in")[i], { autoAlpha: 1, duration: 0.3 }, at + 0.25);
          if (i > 0) {
            tl.to(q(".rule-photo")[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power2.inOut" }, at - 0.15).fromTo(
              q(".rule-photo img")[i],
              { scale: 1.2 },
              { scale: 1, duration: 0.7 },
              at - 0.15,
            );
          }
        });
        tl.to({}, { duration: 0.4 });
      });

      mm.add(MQ.mobile, () => {
        q(".rule").forEach((row) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 75%", once: true } });
          tl.from(row.querySelector(".rule-strike"), { scaleX: 0, duration: 0.7, ease: "power2.inOut" }).from(
            row.querySelector(".rule-in"),
            { autoAlpha: 0.25, duration: 0.5 },
            "-=0.3",
          );
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="ingredients" ref={root} className="bg-paper py-20 md:py-28 lg:flex lg:h-[100svh] lg:items-center lg:py-0 lg:pt-[68px]">
      <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="relative aspect-[4/3] overflow-hidden bg-sand lg:col-span-5 lg:aspect-auto lg:h-[min(72vh,680px)]">
          {rules.map((r, i) => (
            <div key={r.out} className={`rule-photo photo absolute inset-0 ${i > 0 ? "max-lg:hidden" : ""}`}>
              <img
                src={sized(r.p.image, 1000)}
                srcSet={srcSet(r.p.image, [500, 800, 1100])}
                sizes="(min-width: 1024px) 40vw, 100vw"
                alt={r.p.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          <p className="eyebrow">What&apos;s inside</p>
          <h2 className="font-display mt-3 text-[clamp(2.6rem,4.6vw,4.4rem)] leading-[0.98] text-cocoa">
            What we leave out, and what goes in instead.
          </h2>
          <ul className="mt-9 border-t border-line">
            {rules.map((r) => (
              <li key={r.out} className="rule grid grid-cols-1 gap-1 border-b border-line py-5 sm:grid-cols-[18.5rem_1fr] sm:gap-6">
                <p className="rule-out font-display relative w-fit whitespace-nowrap text-[clamp(1.8rem,2.4vw,2.3rem)] leading-tight text-cocoa">
                  <span className="sr-only">No </span>
                  {r.out}
                  <span aria-hidden="true" className="rule-strike absolute left-[-4%] top-[54%] h-[3px] w-[108%] origin-left -rotate-2 rounded-full bg-crimson" />
                </p>
                <p className="rule-in text-[16px] leading-relaxed text-cocoa-soft sm:pt-2">{r.in}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
