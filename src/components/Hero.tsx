"use client";

import { useRef } from "react";
import { products } from "@/data/products";
import { WA_URL, sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { WhatsAppIcon } from "./icons";
import Hibiscus from "./Hibiscus";

const hero = products.find((p) => p.slug === "black-dark-forest")!;
const facts = ["Eggless, every bake", "No refined sugar", "No maida", "Since 2020"];

/**
 * The box opens: a crimson Citta Comida box sits between the two halves of the headline.
 * Scrolling splits the headline, swings the lids apart and opens the window to a
 * full-screen photograph, then the order copy rises in.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      const opened = () => {
        gsap.set(q(".hero-window"), { clipPath: "inset(0% 0% 0% 0% round 0px)" });
        gsap.set(q(".hero-lid, .hero-emblem, .hero-hint, .hero-line"), { autoAlpha: 0 });
        gsap.set(q(".hero-final, .hero-scrim"), { autoAlpha: 1, y: 0 });
        gsap.set(q(".hero-img"), { scale: 1 });
      };

      mm.add(MQ.reduce, opened);

      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };

        // intro, once on load
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(q(".hero-line > span"), { yPercent: 110, duration: 1.2, stagger: 0.12, delay: 0.15 })
          .from(q(".hero-box"), { scale: 0.86, autoAlpha: 0, duration: 1.1 }, 0.25)
          .from(q(".hero-hint"), { autoAlpha: 0, y: 10, duration: 0.8 }, 0.9);

        // scroll: open the box
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: desktop ? "+=150%" : "+=110%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(q(".hero-hint"), { autoAlpha: 0, duration: 0.1 }, 0)
          .to(q(".hero-emblem"), { autoAlpha: 0, scale: 0.85, duration: 0.15 }, 0)
          .to(q(".hero-line-1"), { xPercent: -60, autoAlpha: 0, duration: 0.45 }, 0)
          .to(q(".hero-line-2"), { xPercent: 60, autoAlpha: 0, duration: 0.45 }, 0)
          .to(q(".hero-lid-l"), { x: () => -window.innerWidth * 0.62, rotateY: 35, duration: 0.42, ease: "power2.in" }, 0.05)
          .to(q(".hero-lid-r"), { x: () => window.innerWidth * 0.62, rotateY: -35, duration: 0.42, ease: "power2.in" }, 0.05)
          .to(q(".hero-lid"), { autoAlpha: 0, duration: 0.08 }, 0.4)
          .to(q(".hero-window"), { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.55, ease: "power2.inOut" }, 0.15)
          .fromTo(q(".hero-img"), { scale: 1.25 }, { scale: 1, duration: 0.7 }, 0.1)
          .to(q(".hero-scrim"), { autoAlpha: 1, duration: 0.2 }, 0.6)
          .fromTo(q(".hero-final"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.68)
          .to({}, { duration: 0.1 });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      className="hero relative h-[100svh] min-h-[560px] overflow-hidden bg-cream"
      style={
        {
          "--t": "calc(68px + 21%)",
          "--b": "17%",
          "--x": "max(12%, calc(50% - 17vh))",
        } as React.CSSProperties
      }
    >
      {/* the photograph, seen through the box's window */}
      <div
        className="hero-window absolute inset-0 z-10 overflow-hidden [perspective:1200px]"
        style={{ clipPath: "inset(var(--t) var(--x) var(--b) var(--x) round 6px)" }}
      >
        <img
          src={sized(hero.image, 1800)}
          srcSet={srcSet(hero.image, [800, 1200, 1800, 2400])}
          sizes="100vw"
          alt={`${hero.name} beside a Citta Comida gift box`}
          fetchPriority="high"
          className="hero-img absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "60% 55%" }}
        />
        <div className="hero-scrim invisible absolute inset-0 bg-[linear-gradient(90deg,rgba(42,26,20,0.82)_0%,rgba(42,26,20,0.55)_40%,rgba(42,26,20,0)_72%)] opacity-0 max-lg:bg-[linear-gradient(0deg,rgba(42,26,20,0.88)_0%,rgba(42,26,20,0.6)_48%,rgba(42,26,20,0.05)_80%)]" />

        {/* the lids, sitting exactly on the window */}
        <div
          className="hero-lid hero-lid-l absolute origin-left bg-crimson"
          style={{ top: "var(--t)", bottom: "var(--b)", left: "var(--x)", width: "calc((100% - 2 * var(--x)) / 2 + 1px)" }}
        >
          <span className="absolute inset-x-0 top-[64%] h-3 bg-gold/90" />
        </div>
        <div
          className="hero-lid hero-lid-r absolute origin-right bg-crimson"
          style={{ top: "var(--t)", bottom: "var(--b)", right: "var(--x)", width: "calc((100% - 2 * var(--x)) / 2 + 1px)" }}
        >
          <span className="absolute inset-x-0 top-[64%] h-3 bg-gold/90" />
          <span className="absolute inset-y-0 left-0 w-px bg-crimson-deep" />
        </div>
      </div>

      {/* the box's printed face, over the lids */}
      <div
        className="hero-box pointer-events-none absolute z-20"
        style={{ top: "var(--t)", bottom: "var(--b)", left: "var(--x)", right: "var(--x)" }}
      >
        <div className="hero-emblem flex h-[64%] flex-col items-center justify-center px-4 text-center text-gold">
          <Hibiscus className="h-[clamp(56px,10vh,96px)] w-[clamp(56px,10vh,96px)]" delay={0.4} strokeWidth={3} />
          <p className="mt-3 text-[clamp(13px,1.6vh,16px)] font-semibold uppercase tracking-[0.3em]">Citta Comida</p>
          <p className="font-display-italic mt-1 text-[clamp(15px,2vh,20px)] text-cream/85">Food for your mind &amp; soul</p>
        </div>
      </div>

      {/* the headline, split around the box */}
      <h1 className="font-display pointer-events-none absolute inset-x-0 top-[68px] bottom-0 z-30 text-cocoa">
        <span className="sr-only">Healthier eggless bakes, from Andheri.</span>
        <span aria-hidden="true" className="hero-line hero-line-1 absolute left-[4vw] top-[5%] block overflow-hidden pb-[0.08em] text-[clamp(3rem,9.4vw,10rem)] leading-[0.9] max-lg:top-[3%] max-lg:left-5">
          <span className="block">Healthier eggless</span>
        </span>
        <span aria-hidden="true" className="hero-line hero-line-2 absolute bottom-[1.5%] right-[4vw] block overflow-hidden pb-[0.08em] text-right text-[clamp(3rem,9.4vw,10rem)] leading-[0.9] max-lg:right-5">
          <span className="block">
            bakes, <span className="font-display-italic text-crimson">from Andheri.</span>
          </span>
        </span>
      </h1>

      <p className="hero-hint absolute right-[4vw] top-[calc(68px+6%)] z-30 flex items-center gap-2 text-[14px] font-medium text-cocoa-soft max-lg:hidden">
        <span className="relative h-6 w-px overflow-hidden bg-cocoa/20">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[hint_1.6s_ease-in-out_infinite] bg-crimson" />
        </span>
        Scroll to open the box
      </p>

      {/* revealed at the end of the scroll */}
      <div className="hero-final invisible absolute inset-x-0 bottom-0 z-40 opacity-0">
        <div className="wrap pb-[max(40px,7vh)]">
          <div className="max-w-xl text-cream">
            <p className="text-[14px] font-semibold text-gold">Cloud bakery · Andheri, Mumbai</p>
            <p className="font-display mt-3 text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.98]">Baked without eggs, maida or refined sugar.</p>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-cream/85">
              Cakes, cheesecakes, breads and cookies with whole wheat, jaggery and real couverture. Delivered across Mumbai,
              Thane and Navi Mumbai.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-solid">
                <WhatsAppIcon className="h-[18px] w-[18px]" />
                Order on WhatsApp
              </a>
              <a href="#menu" className="btn btn-glass">
                See the menu
              </a>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] font-medium text-cream/85">
              {facts.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
