"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { orderLink, sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import SmoothScroll from "./motion/SmoothScroll";
import Nav from "./Nav";
import Footer from "./Footer";
import MobileBar from "./MobileBar";
import BakeCard from "./BakeCard";
import { ArrowIcon, WhatsAppIcon } from "./icons";

const label: Record<string, string> = {
  "Cakes & Bakes": "Cakes & cheesecakes",
  "Breads & Breakfast": "Breads & savoury",
  Cookies: "Cookies",
  Pantry: "Pantry",
};

/**
 * One bake's own page. The photo arrives from the menu card (view transition), the name
 * rises letter by letter, then a scroll story: the description lights up word by word
 * while a second photograph opens, and the ingredients drop in.
 */
export default function BakeDetail({ slug, related }: { slug: string; related: string[] }) {
  const p = products.find((x) => x.slug === slug)!;
  const more = related.map((s) => products.find((x) => x.slug === s)!);
  const [option, setOption] = useState(p.options?.[0] ?? "");
  const root = useRef<HTMLDivElement>(null);
  const words = p.description.split(" ");
  const ingredients = (p.ingredients ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const second = p.imageAlt ?? p.image;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(q(".bd-char"), { yPercent: 110, duration: 1.1, stagger: 0.025, delay: 0.25 })
          .from(q(".bd-rise"), { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 0.5);

        const story = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: desktop
            ? { trigger: q(".bd-story")[0], start: "top top", end: "+=170%", pin: true, scrub: 0.6 }
            : { trigger: q(".bd-story")[0], start: "top 70%", end: "bottom 60%", scrub: 0.6 },
        });
        story
          .fromTo(q(".bd-word"), { opacity: 0.18 }, { opacity: 1, stagger: 0.05, duration: 0.3 }, 0)
          .fromTo(q(".bd-second"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power2.inOut" }, 0)
          .fromTo(q(".bd-second img"), { scale: 1.3 }, { scale: 1, duration: 1.6 }, 0)
          .from(q(".bd-ing"), { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.4, ease: "back.out(2)" }, ">-0.4");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <SmoothScroll startAtTop>
      <Nav home={false} />
      <div ref={root}>
        <main>
          {/* hero */}
          <section className="bg-cream pt-[68px]">
            <div className="wrap grid min-h-[calc(100svh-68px)] grid-cols-1 gap-8 pb-12 pt-6 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="order-2 lg:order-1 lg:col-span-6">
                <nav aria-label="Breadcrumb" className="bd-rise flex items-center gap-2 text-[14px] font-medium text-cocoa-soft">
                  <Link href="/#menu" className="link-draw">
                    Menu
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span className="text-crimson">{label[p.category]}</span>
                </nav>
                <h1 className="font-display mt-4 text-[clamp(3.2rem,7vw,7rem)] leading-[0.92] text-cocoa" aria-label={p.name}>
                  {p.name.split(" ").map((w, wi) => (
                    <span key={wi} aria-hidden="true" className="mr-[0.22em] inline-block overflow-hidden pb-[0.06em] align-top last:mr-0">
                      {w.split("").map((c, ci) => (
                        <span key={ci} className="bd-char inline-block">
                          {c}
                        </span>
                      ))}
                    </span>
                  ))}
                </h1>
                <p className="bd-rise font-display-italic mt-4 text-[clamp(1.4rem,2vw,1.8rem)] leading-snug text-crimson">{p.tagline}</p>
                <p className="bd-rise mt-5 text-[22px] font-semibold text-cocoa">{p.price}</p>
                <ul className="bd-rise mt-4 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <li key={t} className="rounded-full bg-paper px-3 py-1.5 text-[14px] font-medium text-cocoa">
                      {t}
                    </li>
                  ))}
                </ul>
                {p.options && p.options.length > 0 && (
                  <fieldset className="bd-rise mt-7">
                    <legend className="text-[14px] font-semibold text-cocoa">Choose</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {p.options.map((o) => (
                        <label
                          key={o}
                          className={`flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[15px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-crimson ${
                            option === o ? "border-cocoa bg-cocoa text-cream" : "border-line text-cocoa hover:border-cocoa/40"
                          }`}
                        >
                          <input type="radio" name="option" value={o} checked={option === o} onChange={() => setOption(o)} className="sr-only" />
                          {o}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                <div className="bd-rise mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href={orderLink(p, option)} target="_blank" rel="noreferrer" className="btn btn-solid">
                    <WhatsAppIcon className="h-[18px] w-[18px]" />
                    Order this on WhatsApp
                  </a>
                  <Link href="/#menu" className="btn btn-quiet">
                    Back to the menu
                  </Link>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-6">
                <div className="photo aspect-[4/5] max-h-[78svh] w-full lg:ml-auto lg:w-auto">
                  <img
                    data-bake-hero={p.slug}
                    src={sized(p.image, 1200)}
                    srcSet={srcSet(p.image, [600, 900, 1200, 1600])}
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    alt={p.name}
                    fetchPriority="high"
                    style={{ viewTransitionName: "bake-photo" }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* scroll story */}
          <section className="bd-story bg-paper py-20 lg:flex lg:h-[100svh] lg:items-center lg:py-0 lg:pt-[68px]">
            <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
              <div className="lg:col-span-7">
                <h2 className="eyebrow">About this bake</h2>
                <p className="font-display mt-4 text-[clamp(1.9rem,3vw,3rem)] leading-[1.12] text-cocoa">
                  {words.map((w, i) => (
                    <span key={i} className="bd-word">
                      {w}{" "}
                    </span>
                  ))}
                </p>
                {ingredients.length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-[14px] font-semibold text-cocoa">What goes in</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {ingredients.map((i) => (
                        <li key={i} className="bd-ing rounded-full border border-cocoa/15 bg-cream px-3.5 py-1.5 text-[15px] text-cocoa">
                          {i}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {p.allergens && (
                  <p className="mt-6 text-[15px] text-cocoa-soft">
                    <span className="font-semibold text-cocoa">Allergens:</span> {p.allergens}
                  </p>
                )}
              </div>
              <div className="bd-second photo aspect-[4/3] lg:col-span-5 lg:aspect-auto lg:h-[min(70vh,640px)]">
                <img
                  src={sized(second, 1000)}
                  srcSet={srcSet(second, [500, 800, 1100])}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  alt={p.imageAlt ? `${p.name}, another look` : p.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                  style={p.imageAlt ? undefined : { objectPosition: "30% 70%" }}
                />
              </div>
            </div>
          </section>

          {/* more */}
          {more.length > 0 && (
            <section className="bg-cream py-20 md:py-28">
              <div className="wrap">
                <div className="flex items-end justify-between gap-6">
                  <h2 className="font-display text-[clamp(2.4rem,4vw,3.8rem)] leading-none text-cocoa">More {label[p.category].toLowerCase()}</h2>
                  <Link href="/#menu" className="link-draw hidden items-center gap-2 text-[16px] font-medium text-cocoa sm:inline-flex">
                    Full menu <ArrowIcon className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
                  {more.map((r) => (
                    <BakeCard key={r.slug} p={r} sizes="(min-width: 640px) 30vw, 100vw" />
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
        <Footer />
      </div>
      <MobileBar orderHref={orderLink(p, option)} menuHref="/#menu" label="Order this" />
    </SmoothScroll>
  );
}
