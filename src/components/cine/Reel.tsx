"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import AddToBox from "../box/AddToBox";

const SIX = ["black-dark-forest", "korean-garlic-bun", "lemon-raspberry-cheesecake", "tiramisu", "babka", "see-salt-cookies"].map(
  (s) => products.find((p) => p.slug === s)!,
);

/**
 * Six signature bakes, one scene each. The section pins; each scene's photograph wipes up over the
 * last while the giant name slides across behind it, and the scene holds still long enough to read
 * and to add it to your box.
 */
export default function Reel() {
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const sceneRef = useRef(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const photos = q(".reel-photo");
        const bgs = q(".reel-bg");
        const names = q(".reel-name");
        const copies = q(".reel-copy");
        gsap.set(photos.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(bgs.slice(1), { autoAlpha: 0 });
        gsap.set(names.slice(1), { xPercent: 40, autoAlpha: 0 });
        gsap.set(copies.slice(1), { y: 40, autoAlpha: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => "+=" + window.innerHeight * (desktop ? 5.5 : 4.5),
            pin: true,
            scrub: 0.7,
            snap: { snapTo: "labels", inertia: false, duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: "power1.inOut" },
            onUpdate: (self) => {
              const i = Math.min(SIX.length - 1, Math.max(0, Math.round((self.animation?.time() ?? 0) - 0.05)));
              if (i !== sceneRef.current) {
                sceneRef.current = i;
                setScene(i);
              }
            },
          },
        });
        tl.addLabel("s0");
        // every scene: name drifts the whole time it's on
        names.forEach((n, i) => tl.fromTo(n, { x: 0 }, { x: () => -window.innerWidth * 0.12, ease: "none", duration: 1 }, i));
        for (let i = 1; i < SIX.length; i++) {
          const at = i - 0.55;
          tl.to(photos[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 }, at)
            .fromTo(photos[i].querySelector("img"), { scale: 1.25 }, { scale: 1, duration: 0.8 }, at)
            .to(photos[i - 1], { scale: 0.92, filter: "brightness(0.5)", duration: 0.55 }, at)
            .to(bgs[i], { autoAlpha: 1, duration: 0.5 }, at)
            .to(bgs[i - 1], { autoAlpha: 0, duration: 0.5 }, at + 0.1)
            .to(names[i - 1], { xPercent: -40, autoAlpha: 0, duration: 0.4 }, at)
            .to(names[i], { xPercent: 0, autoAlpha: 1, duration: 0.5 }, at + 0.1)
            .to(copies[i - 1], { y: -30, autoAlpha: 0, duration: 0.3 }, at)
            .to(copies[i], { y: 0, autoAlpha: 1, duration: 0.35 }, at + 0.25)
            .addLabel(`s${i}`, i);
        }
        tl.to({}, { duration: 0.3 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="signature" aria-labelledby="reel-title" className="relative h-[100svh] min-h-[640px] overflow-hidden bg-[#0d0705] text-cream motion-reduce:h-auto">
      {/* blurred, dimmed copies of each photo light the room */}
      {SIX.map((p, i) => (
        <div key={p.slug} aria-hidden="true" className={`reel-bg absolute inset-0 ${i === 0 ? "" : "motion-reduce:hidden"}`}>
          <img src={sized(p.image, 400)} alt="" className="h-full w-full scale-125 object-cover opacity-35 blur-2xl" />
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_60%_50%,transparent,rgba(13,7,5,0.92))]" />
        </div>
      ))}

      <div className="relative flex h-full flex-col pt-[84px] lg:pt-[92px]">
        <div className="wrap flex items-baseline justify-between">
          <h2 id="reel-title" className="text-[14px] font-semibold uppercase tracking-[0.24em] text-gold">
            Signature bakes
          </h2>
          <p className="font-display text-2xl tabular-nums text-cream/70" aria-live="polite">
            {String(scene + 1).padStart(2, "0")} <span className="text-cream/35">/ 0{SIX.length}</span>
          </p>
        </div>

        <div className="relative min-h-0 flex-1">
          {/* giant names, behind */}
          {SIX.map((p, i) => (
            <p
              key={p.slug}
              aria-hidden="true"
              className={`reel-name font-display pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap pl-[4vw] text-[clamp(5rem,17vw,17rem)] leading-none text-cream/[0.09] ${i === 0 ? "" : "motion-reduce:hidden"}`}
            >
              {p.name}
            </p>
          ))}

          <div className="wrap relative grid h-full grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12 max-lg:grid-rows-[1fr_auto]">
            {/* the photographs, stacked; each new one wipes up */}
            <div className="relative h-full min-h-0 lg:col-span-6 lg:col-start-7 lg:h-[min(72svh,700px)] max-lg:py-4">
              {SIX.map((p, i) => (
                <div
                  key={p.slug}
                  className={`reel-photo absolute inset-0 overflow-hidden rounded-[10px] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] max-lg:inset-y-4 ${i === 0 ? "" : "motion-reduce:hidden"}`}
                  style={{ zIndex: i + 1 }}
                >
                  <img src={sized(p.image, 1200)} srcSet={srcSet(p.image, [600, 900, 1200, 1600])} sizes="(min-width: 1024px) 45vw, 92vw" alt={p.name} loading="lazy" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>

            {/* the words for each scene */}
            <div className="relative lg:col-span-6 lg:col-start-1 lg:row-start-1 max-lg:min-h-[230px] max-lg:pb-6">
              {SIX.map((p, i) => (
                <div
                  key={p.slug}
                  className={`reel-copy absolute inset-x-0 bottom-0 lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 ${i === 0 ? "" : "motion-reduce:hidden"} ${scene === i ? "" : "pointer-events-none"}`}
                  inert={scene !== i}
                >
                  <p className="text-[14px] font-semibold text-gold">{p.tags.slice(0, 3).join(" · ")}</p>
                  <h3 className="font-display mt-2 text-[clamp(2.6rem,5.4vw,5.6rem)] leading-[0.92]">{p.name}</h3>
                  <p className="font-display-italic mt-3 text-[clamp(1.2rem,1.8vw,1.6rem)] leading-snug text-cream/75 max-lg:line-clamp-2">{p.tagline}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-8">
                    <AddToBox slug={p.slug} className="btn-solid" />
                    <Link href={`/bakes/${p.slug}`} tabIndex={scene === i ? 0 : -1} className="btn border border-cream/25 text-cream hover:border-cream">
                      See the bake
                    </Link>
                    <span className="text-[16px] font-medium text-cream/70">{p.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* progress dashes */}
        <div className="wrap flex gap-2 pb-6 motion-reduce:hidden" aria-hidden="true">
          {SIX.map((p, i) => (
            <span key={p.slug} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= scene ? "bg-gold" : "bg-cream/15"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
