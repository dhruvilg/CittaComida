"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { usePredecode } from "@/lib/predecode";
import AddToBox from "../box/AddToBox";

const SIX = ["black-dark-forest", "korean-garlic-bun", "lemon-raspberry-cheesecake", "tiramisu", "babka", "see-salt-cookies"].map((s) =>
  products.find((p) => p.slug === s)!,
);

/**
 * Six signature bakes as a short film. The stage opens out from a framed picture to the full screen,
 * then pins. Each new bake opens through an iris from the middle of the last one, with a warm flare,
 * a slow push-in on the photograph and its name rising letter by letter. Every scene holds still to
 * read and to add the bake to your box. With reduced motion the six simply stack.
 */
export default function Reel() {
  const root = useRef<HTMLElement>(null);
  usePredecode(root, ".rs-img");
  const [scene, setScene] = useState(0);
  const [live, setLive] = useState(false);
  const sceneRef = useRef(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        setLive(true);
        const scenes = q(".rs");
        const imgs = q(".rs-img");
        const names = scenes.map((s) => s.querySelectorAll(".rs-char"));
        const cards = q(".rs-card");
        const flare = q(".rs-flare")[0];

        gsap.set(cards.slice(1), { y: 40, autoAlpha: 0 });
        names.slice(1).forEach((n) => gsap.set(n, { yPercent: 115 }));

        // the stage opens out to the whole screen as it arrives: a clip on a big screen, a cheap
        // zoom on a phone (phones repaint clip-paths every frame; transforms they hand to the GPU)
        const arrive = { trigger: root.current, start: "top bottom", end: "top top", scrub: true };
        if (desktop) {
          gsap.fromTo(
            q(".rs-stage"),
            { clipPath: "inset(9% 7% 9% 7% round 28px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: arrive },
          );
        } else {
          gsap.fromTo(q(".rs-stage"), { scale: 0.9 }, { scale: 1, ease: "none", scrollTrigger: arrive });
        }
        gsap.fromTo(imgs[0], { scale: 1.3 }, { scale: 1.02, ease: "none", scrollTrigger: { ...arrive } });
        gsap.from(names[0], {
          yPercent: 115,
          stagger: 0.03,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 35%", toggleActions: "play none none reverse" },
        });

        // the section is tall and its stage is sticky (the browser keeps it still, no jumping);
        // the scroll through the section drives the film
        const tl = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            invalidateOnRefresh: true,
            scrub: desktop ? 0.8 : 0.4,
            snap: desktop ? { snapTo: "labels", inertia: false, duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: "power2.inOut" } : undefined,
            onUpdate: (self) => {
              const t = self.progress * (self.animation?.duration() ?? 0);
              const i = Math.min(SIX.length - 1, Math.max(0, Math.round(t - 0.1)));
              if (i !== sceneRef.current) {
                sceneRef.current = i;
                setScene(i);
              }
            },
          },
        });
        tl.addLabel("s0", 0);
        // a slow push-in on every photograph while its scene is on
        imgs.slice(1).forEach((im, k) => tl.fromTo(im, { scale: 1.3 }, { scale: 1, ease: "none", duration: 1.6 }, k + 0.4));

        if (desktop) gsap.set(scenes.slice(1), { clipPath: "circle(0% at 50% 55%)" });
        else gsap.set(scenes.slice(1), { yPercent: 100 });

        for (let i = 1; i < SIX.length; i++) {
          const at = i - 0.6;
          if (desktop) {
            // an iris opens from the middle of the last bake, with a warm flare
            tl.to(scenes[i], { clipPath: "circle(150% at 50% 55%)", duration: 0.6, ease: "power2.in" }, at)
              .fromTo(flare, { opacity: 0, scale: 0.4 }, { opacity: 0.9, scale: 1.3, duration: 0.3, ease: "power2.in" }, at + 0.15)
              .to(flare, { opacity: 0, scale: 1.8, duration: 0.3, ease: "power2.out" }, at + 0.45);
          } else {
            // the next bake rises over the last like a curtain, its photo sliding the other way
            tl.to(scenes[i], { yPercent: 0, duration: 0.6, ease: "power2.inOut" }, at).fromTo(
              imgs[i],
              { yPercent: -30 },
              { yPercent: 0, duration: 0.6, ease: "power2.inOut", immediateRender: false },
              at,
            );
          }
          tl.to(scenes[i - 1], { scale: 0.9, duration: 0.6, ease: "power2.in" }, at)
            .to(names[i - 1], { yPercent: -115, stagger: { amount: 0.08 }, duration: 0.25, ease: "power2.in" }, at)
            .to(names[i], { yPercent: 0, stagger: { amount: 0.12 }, duration: 0.3, ease: "expo.out" }, at + 0.18)
            .to(cards[i - 1], { y: -30, autoAlpha: 0, duration: 0.25 }, at)
            .to(cards[i], { y: 0, autoAlpha: 1, duration: 0.25, ease: "power3.out" }, at + 0.3)
            .addLabel(`s${i}`, i);
        }
        return () => setLive(false);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="signature"
      aria-labelledby="reel-title"
      className="relative h-[600lvh] scroll-mt-[-80px] bg-cocoa lg:h-[700lvh] motion-reduce:h-auto"
    >
      <h2 id="reel-title" className="sr-only">
        Signature bakes
      </h2>
      <div className="rs-sticky sticky top-0 h-[100svh] min-h-[600px] overflow-hidden supports-[height:100lvh]:h-[100lvh] motion-reduce:relative motion-reduce:h-auto">
        <div className="rs-stage relative h-full overflow-hidden bg-sand motion-reduce:h-auto">
          {SIX.map((p, i) => (
            <div
              key={p.slug}
              className="rs absolute inset-0 overflow-hidden motion-reduce:relative motion-reduce:h-[90svh]"
              style={{ zIndex: i + 1 }}
              aria-label={`${p.name}, signature bake ${i + 1} of ${SIX.length}`}
              role="group"
            >
              <img
                src={sized(p.image, 1600)}
                srcSet={srcSet(p.image, [800, 1200, 1600, 2200])}
                sizes="100vw"
                alt={p.name}
                loading={i === 0 ? "eager" : "lazy"}
                className="rs-img absolute inset-0 h-full w-full object-cover"
              />
              {/* soft shade at the foot so the words read over any photograph */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(to_top,rgba(42,26,20,0.92)_0%,rgba(42,26,20,0.7)_30%,rgba(42,26,20,0.25)_55%,transparent_72%),linear-gradient(to_bottom,rgba(42,26,20,0.35),transparent_22%)]"
              />

              <div className="absolute inset-x-0 bottom-0">
                {/* the name, huge, rising letter by letter */}
                <p
                  aria-hidden="true"
                  className="wrap font-display pointer-events-none overflow-hidden pb-3 text-[clamp(3.2rem,12.5vw,13rem)] leading-[0.95] text-cream lg:pb-5"
                >
                  {p.name.split(" ").map((w, wi, all) => (
                    <span key={wi} className="inline-block overflow-hidden whitespace-nowrap align-bottom">
                      {w.split("").map((c, ci) => (
                        <span key={ci} className="rs-char inline-block">
                          {c}
                        </span>
                      ))}
                      {wi < all.length - 1 && <span className="inline-block">&nbsp;</span>}
                    </span>
                  ))}
                </p>

                {/* what it is, and the box */}
                <div className="rs-card">
                  <div className="wrap pb-[calc(100lvh-100svh+6rem)] lg:flex lg:items-end lg:justify-between lg:gap-10 lg:pb-12" inert={live && scene !== i}>
                    <div className="max-w-xl text-cream">
                      <p className="text-[14px] font-semibold uppercase tracking-[0.2em] text-gold">{p.tags.slice(0, 3).join(" · ")}</p>
                      <p className="font-display-italic mt-2 text-[clamp(1.25rem,2vw,1.75rem)] leading-snug text-cream/90">{p.tagline}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3 lg:mr-[170px] lg:mt-0 lg:shrink-0">
                      <span className="rounded-full bg-cocoa/45 px-4 py-2 text-[16px] font-semibold text-cream lg:bg-cream/15 lg:backdrop-blur-md">{p.price}</span>
                      <AddToBox slug={p.slug} tone="light" />
                      <Link href={`/bakes/${p.slug}`} className="btn btn-glass">
                        See the bake
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* a warm flare that blooms as each bake opens */}
          <div
            aria-hidden="true"
            className="rs-flare pointer-events-none absolute inset-0 z-20 opacity-0 mix-blend-screen max-lg:hidden motion-reduce:hidden"
            style={{
              background: "radial-gradient(40% 40% at 50% 55%, rgba(255,236,200,0.95), rgba(201,162,78,0.45) 45%, transparent 75%)",
            }}
          />

          {/* chapter mark and counter */}
          <div className="rs-top pointer-events-none absolute inset-x-0 top-0 z-30 pt-[84px] lg:pt-[92px] motion-reduce:hidden" aria-hidden="true">
            <div className="wrap flex items-center justify-between">
              <span className="rounded-full bg-cream px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.22em] text-crimson lg:bg-cream/90 lg:backdrop-blur-md">
                Signature bakes
              </span>
              <span className="font-display rounded-full bg-cream px-4 py-1 text-2xl tabular-nums text-cocoa lg:bg-cream/90 lg:backdrop-blur-md">
                {String(scene + 1).padStart(2, "0")} <span className="text-cocoa/40">/ 0{SIX.length}</span>
              </span>
            </div>
            <div className="wrap mt-3 flex gap-1.5">
              {SIX.map((p, i) => (
                <span key={p.slug} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= scene ? "bg-cream" : "bg-cream/30"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
