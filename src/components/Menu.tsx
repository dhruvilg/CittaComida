"use client";

import { useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { products, type Category } from "@/data/products";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import BakeCard from "./BakeCard";
import Hibiscus from "./Hibiscus";

const chapters: { id: Category; label: string }[] = [
  { id: "Cakes & Bakes", label: "Cakes & cheesecakes" },
  { id: "Breads & Breakfast", label: "Breads & savoury" },
  { id: "Cookies", label: "Cookies" },
  { id: "Pantry", label: "Pantry" },
];

const groups = chapters.map((c) => ({ ...c, items: products.filter((p) => p.category === c.id) }));
const total = products.length;
const ordered = groups.flatMap((g) => g.items);

/**
 * Desktop: the section pins and vertical scroll drives a long strip of bakes sideways,
 * in four chapters, each name sliding against its photo.
 * Phones and tablets: one swipeable row per chapter.
 */
export default function Menu() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const el = track.current!;
        const viewport = el.parentElement!;
        gsap.set(viewport, { overflow: "visible" });
        const distance = () => Math.max(0, el.scrollWidth - viewport.clientWidth);
        const chapterEls = gsap.utils.toArray<HTMLElement>(".menu-chapter", el);

        const move = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => "+=" + distance() * 0.8,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set(".menu-progress", { scaleX: self.progress });
              const x = self.progress * distance() + viewport.clientWidth * 0.35;
              let idx = 0;
              chapterEls.forEach((c, i) => c.offsetLeft <= x && (idx = i));
              if (idx !== activeRef.current) {
                activeRef.current = idx;
                setActive(idx);
              }
            },
          },
        });
        st.current = move.scrollTrigger ?? null;

        // each bake: photo drifts inside its frame, name slides against it
        gsap.utils.toArray<HTMLElement>(".bake-card", el).forEach((card) => {
          gsap.fromTo(
            card.querySelector(".bake-img"),
            { xPercent: -6, scale: 1.14 },
            {
              xPercent: 6,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: move, start: "left right", end: "right left", scrub: true },
            },
          );
          gsap.fromTo(
            card.querySelector(".bake-name"),
            { x: 70, autoAlpha: 0.15 },
            {
              x: 0,
              autoAlpha: 1,
              ease: "power2.out",
              scrollTrigger: { trigger: card, containerAnimation: move, start: "left 95%", end: "left 55%", scrub: true },
            },
          );
        });
        gsap.utils.toArray<HTMLElement>(".menu-chapter", el).forEach((c) => {
          gsap.from(c.querySelectorAll(".chapter-line"), {
            yPercent: 100,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: c, containerAnimation: move, start: "left 85%", end: "left 45%", scrub: true },
          });
        });
        return () => {
          st.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const goTo = (i: number) => {
    const s = st.current;
    const el = track.current;
    const chapter = el?.querySelectorAll<HTMLElement>(".menu-chapter")[i];
    if (s && el && chapter) {
      const y = s.start + Math.min((chapter.offsetLeft - 8) * 0.8, s.end - s.start);
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      document.getElementById(`menu-row-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section id="menu" ref={root} className="relative bg-cream pt-24 pb-20 lg:flex lg:h-[100svh] lg:flex-col lg:pb-8 lg:pt-[92px]">
      <div className="wrap">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">The menu</p>
            <h2 className="font-display mt-2 text-[clamp(2.6rem,4.4vw,4.2rem)] leading-[0.98] text-cocoa">
              {total} bakes, every one of them eggless.
            </h2>
          </div>
          <nav aria-label="Menu chapters" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:shrink-0 lg:px-0">
            {chapters.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => goTo(i)}
                aria-current={active === i ? "true" : undefined}
                className={`flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[15px] font-medium transition-colors ${
                  active === i ? "border-cocoa bg-cocoa text-cream" : "border-line text-cocoa hover:border-cocoa/40"
                }`}
              >
                {c.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-5 hidden h-px w-full bg-line lg:block">
          <div className="menu-progress h-px w-full origin-left scale-x-0 bg-crimson" />
        </div>
      </div>

      {/* desktop: the strip */}
      <div className="hidden min-h-0 flex-1 overflow-x-auto lg:block">
        <div ref={track} className="relative flex h-full items-center gap-8 pl-[max(40px,calc((100vw-1280px)/2+40px))] pr-[8vw] pt-6 will-change-transform">
          {groups.map((g) => (
            <div key={g.id} className="contents">
              <div className="menu-chapter flex h-[min(56vh,540px)] w-[min(40vh,390px)] shrink-0 flex-col justify-between bg-crimson p-8 text-cream">
                <Hibiscus className="h-12 w-12 text-gold" draw={false} strokeWidth={4} />
                <div>
                  <p className="overflow-hidden text-[15px] font-semibold text-gold">
                    <span className="chapter-line block">{g.items.length} bakes</span>
                  </p>
                  <h3 className="font-display mt-2 overflow-hidden text-[clamp(2.6rem,4vw,3.6rem)] leading-[0.95]">
                    <span className="chapter-line block">{g.label}</span>
                  </h3>
                </div>
              </div>
              {g.items.map((p) => (
                <BakeCard
                  key={p.slug}
                  p={p}
                  index={ordered.indexOf(p)}
                  total={total}
                  className="w-[min(44.8vh,432px)] shrink-0"
                  imgClass="h-[min(56vh,540px)] w-full"
                  sizes="432px"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* phones and tablets: swipeable rows */}
      <div className="mt-8 space-y-12 lg:hidden">
        {groups.map((g, i) => (
          <div key={g.id} id={`menu-row-${i}`} className="scroll-mt-24">
            <div className="wrap flex items-baseline justify-between">
              <h3 className="font-display text-[2.1rem] leading-none text-cocoa">{g.label}</h3>
              <span className="text-[14px] text-cocoa/60">{g.items.length} bakes · swipe</span>
            </div>
            <div className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:px-10">
              {g.items.map((p) => (
                <BakeCard key={p.slug} p={p} className="w-[68vw] shrink-0 snap-start md:w-[38vw]" imgClass="aspect-[4/5]" sizes="(min-width: 768px) 38vw, 68vw" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
