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
 * Scrolling splits the headline and swings the two lids open like doors, showing the cake
 * inside; then the box's window grows into a photo panel (right half on desktop, top of the
 * screen on phones) and the order copy rises in beside it on the page's own cream.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const sec = root.current!;
      const mm = gsap.matchMedia();

      const NAV = 68;
      const boxClip = () => {
        const W = sec.clientWidth;
        const H = sec.clientHeight;
        const t = NAV + 0.21 * H;
        const b = 0.17 * H;
        const half = 0.17 * window.innerHeight;
        if (window.matchMedia("(min-width: 1024px)").matches) {
          // on desktop the box waits where the photo panel will be
          const c = 0.73 * W;
          return `inset(${t}px ${W - c - half}px ${b}px ${c - half}px round 6px)`;
        }
        const x = Math.max(0.12 * W, W / 2 - half);
        return `inset(${t}px ${x}px ${b}px ${x}px round 6px)`;
      };
      const finalClip = () => {
        const W = sec.clientWidth;
        if (window.matchMedia("(min-width: 1024px)").matches) return `inset(${NAV}px 0px 0px ${Math.round(W * 0.46)}px round 0px)`;
        const copy = q(".hero-final")[0] as HTMLElement;
        return `inset(${NAV}px 0px ${copy.offsetHeight}px 0px round 0px)`;
      };

      mm.add(MQ.reduce, () => {
        const set = () => gsap.set(q(".hero-window"), { clipPath: finalClip() });
        set();
        gsap.set(q(".hero-lids, .hero-emblem, .hero-hint, .hero-line"), { autoAlpha: 0 });
        gsap.set(q(".hero-final"), { autoAlpha: 1, y: 0 });
        gsap.set(q(".hero-img"), { scale: 1 });
        window.addEventListener("resize", set);
        return () => window.removeEventListener("resize", set);
      });

      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };

        // intro, once on load
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(q(".hero-line > span"), { yPercent: 110, duration: 1.2, stagger: 0.12, delay: 0.15 })
          .from(q(".hero-box, .hero-lids"), { scale: 0.88, autoAlpha: 0, duration: 1.1 }, 0.25)
          .from(q(".hero-hint"), { autoAlpha: 0, y: 10, duration: 0.8 }, 0.9);

        // scroll: open the box
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: desktop ? "+=160%" : "+=120%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(q(".hero-hint"), { autoAlpha: 0, duration: 0.08 }, 0)
          .to(q(".hero-emblem"), { autoAlpha: 0, scale: 0.9, duration: 0.12 }, 0)
          .to(q(".hero-line-1"), { xPercent: -45, autoAlpha: 0, duration: 0.3, ease: "power1.in" }, 0)
          .to(q(".hero-line-2"), { xPercent: 45, autoAlpha: 0, duration: 0.3, ease: "power1.in" }, 0)
          // the lids swing open on their outer edges and are gone before the window grows
          .to(q(".hero-lid-l"), { rotateY: -112, duration: 0.32, ease: "power2.in" }, 0.06)
          .to(q(".hero-lid-r"), { rotateY: 112, duration: 0.32, ease: "power2.in" }, 0.06)
          .to(q(".hero-lids"), { autoAlpha: 0, duration: 0.06 }, 0.34)
          .fromTo(q(".hero-img"), { scale: 1.18 }, { scale: 1, duration: 0.6, ease: "power1.out" }, 0.08)
          .fromTo(q(".hero-window"), { clipPath: boxClip }, { clipPath: finalClip, duration: 0.42, ease: "power2.inOut" }, 0.36)
          .fromTo(q(".hero-final"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.7)
          .to({}, { duration: 0.08 });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const box = { top: "var(--t)", bottom: "var(--b)", left: "var(--xl)", right: "var(--xr)" } as const;

  return (
    <section
      ref={root}
      id="top"
      className="hero relative h-[100svh] min-h-[600px] overflow-hidden bg-cream [--b:17%] [--t:calc(68px+21%)] [--xl:max(12%,calc(50%-17vh))] [--xr:max(12%,calc(50%-17vh))] lg:[--xl:calc(73%-17vh)] lg:[--xr:calc(27%-17vh)]"
    >
      {/* the photograph, seen through the box's window */}
      <div className="hero-window absolute inset-0 z-10 overflow-hidden" style={{ clipPath: "inset(var(--t) var(--xr) var(--b) var(--xl) round 6px)" }}>
        <img
          src={sized(hero.image, 1800)}
          srcSet={srcSet(hero.image, [800, 1200, 1800, 2400])}
          sizes="(min-width: 1024px) 54vw, 100vw"
          alt={`${hero.name} beside a Citta Comida gift box`}
          fetchPriority="high"
          className="hero-img absolute inset-0 h-full w-full object-cover lg:left-[46%] lg:w-[54%]"
          style={{ objectPosition: "55% 74%" }}
        />
      </div>

      {/* the lids: two doors hinged on the box's outer edges */}
      <div className="hero-lids pointer-events-none absolute z-20 flex [perspective:1400px]" style={box}>
        <div className="hero-lid hero-lid-l relative h-full w-1/2 origin-left bg-crimson [backface-visibility:hidden]">
          <span className="absolute inset-x-0 top-[64%] h-3 bg-gold/90" />
          <span className="absolute inset-y-0 right-0 w-px bg-crimson-deep" />
        </div>
        <div className="hero-lid hero-lid-r relative h-full w-1/2 origin-right bg-crimson [backface-visibility:hidden]">
          <span className="absolute inset-x-0 top-[64%] h-3 bg-gold/90" />
        </div>
      </div>

      {/* the box's printed face, over the lids */}
      <div className="hero-box pointer-events-none absolute z-20" style={box}>
        <div className="hero-emblem flex h-[64%] flex-col items-center justify-center px-4 text-center text-gold">
          <Hibiscus className="h-[clamp(56px,10vh,96px)] w-[clamp(56px,10vh,96px)]" delay={0.4} strokeWidth={3} />
          <p className="mt-3 text-[clamp(13px,1.6vh,16px)] font-semibold uppercase tracking-[0.3em]">Citta Comida</p>
          <p className="font-display-italic mt-1 text-[clamp(15px,2vh,20px)] text-cream/85">Food for your mind &amp; soul</p>
        </div>
      </div>

      {/* the headline, split around the box */}
      <h1 className="font-display pointer-events-none absolute inset-x-0 top-[68px] bottom-0 z-30 text-cocoa">
        <span className="sr-only">Healthier eggless bakes, from Andheri.</span>
        <span aria-hidden="true" className="hero-line hero-line-1 absolute left-[4vw] top-[5%] block overflow-hidden pb-[0.08em] text-[clamp(3rem,9.4vw,10rem)] leading-[0.9] max-lg:left-5 max-lg:top-[3%]">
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

      {/* revealed at the end, on the page's cream: under the photo on phones, beside it on desktop */}
      <div className="hero-final invisible absolute inset-x-0 bottom-0 z-40 opacity-0 lg:inset-y-0 lg:right-auto lg:flex lg:w-[46%] lg:items-center lg:pt-[68px]">
        <div className="px-5 pb-6 pt-5 md:px-10 lg:pl-[max(40px,calc((100vw-1280px)/2+40px))] lg:pr-12 lg:pb-0 lg:pt-0">
          <p className="eyebrow">Cloud bakery · Andheri, Mumbai</p>
          <p className="font-display mt-2 text-[clamp(2.1rem,4.2vw,4.4rem)] leading-[0.98] text-cocoa lg:mt-3">
            Baked without eggs, maida or refined sugar.
          </p>
          <p className="mt-4 max-w-md text-[17px] leading-relaxed text-cocoa-soft max-lg:hidden">
            Cakes, cheesecakes, breads and cookies with whole wheat, jaggery and real couverture. Delivered across Mumbai, Thane
            and Navi Mumbai.
          </p>
          <div className="mt-5 flex gap-3 lg:mt-8">
            <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-solid max-sm:flex-[1.6] max-sm:!px-4">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Order on WhatsApp
            </a>
            <a href="#menu" className="btn btn-quiet max-sm:flex-1 max-sm:!px-4">
              See the menu
            </a>
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[14px] font-medium text-cocoa lg:mt-7 lg:gap-x-5">
            {facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-crimson" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
