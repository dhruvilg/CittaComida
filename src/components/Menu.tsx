"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { products, type Category } from "@/data/products";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import BakeCard from "./BakeCard";
import { sized } from "@/lib/site";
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
 * One strip of all 26 bakes in four chapters. The section pins and vertical scroll drives it sideways.
 * Desktop: photos drift in their frames and names slide against them.
 * Phones and tablets: a 3D deck. The centre bake stands square, its neighbours swing away,
 * each stop snaps to a bake, and a counter and the chapter chips follow along.
 * Reduced motion: a plain row you swipe.
 */
export default function Menu() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const st = useRef<{ trigger: ScrollTrigger; factor: number; centre: boolean } | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const lenis = useLenis();

  const setChapter = (idx: number) => {
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActive(idx);
    }
  };

  // keep the active chip in view on small screens
  useEffect(() => {
    const row = chips.current;
    const chip = row?.children[active] as HTMLElement | undefined;
    if (row && chip && row.scrollWidth > row.clientWidth) row.scrollTo({ left: chip.offsetLeft - 20, behavior: "smooth" });
  }, [active]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const el = track.current!;
        const viewport = el.parentElement!;
        gsap.set(viewport, { overflow: "visible" });
        const items = gsap.utils.toArray<HTMLElement>(".menu-item", el);
        const chapterEls = gsap.utils.toArray<HTMLElement>(".menu-chapter", el);
        const factor = desktop ? 0.8 : 0.55;

        // phones centre the first and last items; desktop starts on the content edge
        const first = items[0];
        const last = items[items.length - 1];
        const startX = () => (desktop ? 0 : viewport.clientWidth / 2 - (first.offsetLeft + first.offsetWidth / 2));
        const endX = () =>
          desktop
            ? -Math.max(0, el.scrollWidth - viewport.clientWidth)
            : viewport.clientWidth / 2 - (last.offsetLeft + last.offsetWidth / 2);
        const distance = () => Math.abs(endX() - startX());

        // the deck: every item tilts by its distance from the centre of the screen
        const deck = () => {
          const vw = viewport.clientWidth;
          const tx = Number(gsap.getProperty(el, "x"));
          let nearest = 0;
          let best = Infinity;
          items.forEach((it, i) => {
            const d = (it.offsetLeft + it.offsetWidth / 2 + tx - vw / 2) / vw;
            const a = Math.min(Math.abs(d), 1.2);
            if (Math.abs(d) < best) {
              best = Math.abs(d);
              nearest = i;
            }
            gsap.set(it, {
              rotateY: gsap.utils.clamp(-50, 50, -d * 62),
              scale: 1 - a * 0.2,
              z: -a * 140,
              opacity: 1 - a * 0.45,
              transformPerspective: 900,
              transformOrigin: d > 0 ? "0% 50%" : "100% 50%",
            });
          });
          const it = items[nearest];
          if (counter.current) {
            const n = it.dataset.n;
            counter.current.textContent = n ? `${n.padStart(2, "0")} / ${total}` : `${it.dataset.count} bakes`;
          }
          setChapter(Number(it.dataset.chapter));
        };

        gsap.set(el, { x: startX() });
        const move = gsap.fromTo(
          el,
          { x: startX },
          {
            x: endX,
            ease: "none",
            onUpdate: desktop ? undefined : deck,
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: () => "+=" + distance() * factor,
              pin: true,
              scrub: desktop ? 0.6 : 0.4,
              invalidateOnRefresh: true,
              snap: desktop
                ? undefined
                : { snapTo: 1 / (items.length - 1), inertia: false, duration: { min: 0.15, max: 0.45 }, delay: 0.06, ease: "power2.inOut" },
              onUpdate: (self) => {
                gsap.set(".menu-progress", { scaleX: self.progress });
                if (desktop) {
                  const x = -Number(gsap.getProperty(el, "x")) + viewport.clientWidth * 0.35;
                  let idx = 0;
                  chapterEls.forEach((c, i) => c.offsetLeft <= x && (idx = i));
                  setChapter(idx);
                }
              },
            },
          },
        );
        st.current = { trigger: move.scrollTrigger!, factor, centre: !desktop };
        if (!desktop) deck();

        if (desktop) {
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
          chapterEls.forEach((c) => {
            gsap.from(c.querySelectorAll(".chapter-line"), {
              yPercent: 100,
              stagger: 0.08,
              ease: "power3.out",
              scrollTrigger: { trigger: c, containerAnimation: move, start: "left 85%", end: "left 45%", scrub: true },
            });
          });
        }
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
    if (!chapter) return;
    if (s && el) {
      const firstItem = el.querySelector<HTMLElement>(".menu-item")!;
      const along = s.centre ? chapter.offsetLeft - firstItem.offsetLeft : chapter.offsetLeft - 8;
      const y = s.trigger.start + Math.min(Math.max(0, along) * s.factor, s.trigger.end - s.trigger.start);
      if (lenis) lenis.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      // reduced motion: the strip scrolls natively
      chapter.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    }
  };

  return (
    <section
      id="menu"
      ref={root}
      className="relative flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-cream pb-[92px] pt-[84px] md:pb-10 lg:pb-8 lg:pt-[92px] motion-reduce:h-auto motion-reduce:pb-16"
    >
      <div className="wrap">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-5">
          <div className="min-w-0">
            <p className="eyebrow flex items-center justify-between gap-4">
              <span>The menu</span>
              <span ref={counter} className="tabular-nums text-cocoa-soft lg:hidden" aria-hidden="true" />
            </p>
            <h2 className="font-display mt-1 text-[clamp(2.1rem,4.4vw,4.2rem)] leading-[0.98] text-cocoa lg:mt-2">
              {total} bakes, every one of them eggless.
            </h2>
          </div>
          <nav aria-label="Menu chapters" ref={chips} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:shrink-0 lg:px-0">
            {chapters.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => goTo(i)}
                aria-current={active === i ? "true" : undefined}
                className={`flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[15px] font-medium transition-colors duration-300 ${
                  active === i ? "border-cocoa bg-cocoa text-cream" : "border-line text-cocoa hover:border-cocoa/40"
                }`}
              >
                {c.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-3 h-px w-full bg-line lg:mt-5 motion-reduce:hidden">
          <div className="menu-progress h-px w-full origin-left scale-x-0 bg-crimson" />
        </div>
      </div>

      {/* the strip */}
      <div className="no-scrollbar min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto motion-reduce:mt-4">
        <div
          ref={track}
          className="relative flex h-full items-stretch gap-4 px-5 pt-4 will-change-transform md:gap-6 lg:items-center lg:gap-8 lg:pl-[max(40px,calc((100vw-1280px)/2+40px))] lg:pr-[8vw] lg:pt-6 motion-reduce:h-[min(560px,70svh)]"
        >
          {groups.map((g, gi) => (
            <div key={g.id} className="contents">
              <div
                className="menu-item menu-chapter relative flex w-[70vw] shrink-0 snap-center flex-col overflow-hidden bg-crimson p-5 text-cream md:w-[40vw] lg:h-[min(56vh,540px)] lg:w-[min(42vh,410px)] lg:p-7"
                data-chapter={gi}
                data-count={g.items.length}
              >
                {/* a large faint flower in the corner, like the box */}
                <Hibiscus className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 text-gold/15" draw={false} strokeWidth={2} />
                <div className="relative flex items-baseline justify-between">
                  <span className="font-display text-[2.6rem] leading-none text-gold">{String(gi + 1).padStart(2, "0")}</span>
                  <span className="text-[13px] font-semibold uppercase tracking-[0.18em] text-cream/70">Chapter</span>
                </div>

                {/* a fan of this chapter's real photos */}
                <div className="relative my-3 min-h-0 flex-1" aria-hidden="true">
                  {g.items.slice(0, 3).map((p, k) => (
                    <span
                      key={p.slug}
                      className="absolute top-1/2 block aspect-square w-[52%] border-[5px] border-cream bg-sand shadow-[0_18px_30px_-16px_rgba(0,0,0,0.6)]"
                      style={{
                        left: ["4%", "44%", "24%"][k],
                        transform: `translateY(${["-58%", "-40%", "-46%"][k]}) rotate(${[-8, 7, -1][k]}deg)`,
                        zIndex: [1, 2, 3][k],
                      }}
                    >
                      <img src={sized(p.image, 400)} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </span>
                  ))}
                </div>

                <div className="relative">
                  <p className="overflow-hidden text-[15px] font-semibold text-gold">
                    <span className="chapter-line block">{g.items.length} bakes</span>
                  </p>
                  <h3 className="font-display mt-1 overflow-hidden text-[clamp(2.2rem,3.6vw,3.2rem)] leading-[0.95]">
                    <span className="chapter-line block">{g.label}</span>
                  </h3>
                  <p className="mt-2.5 line-clamp-2 text-[14px] leading-snug text-cream/75">
                    {g.items
                      .slice(0, 3)
                      .map((p) => p.name)
                      .join(", ")}
                    {g.items.length > 3 ? ` and ${g.items.length - 3} more` : ""}
                  </p>
                </div>
              </div>
              {g.items.map((p) => {
                const idx = ordered.indexOf(p);
                return (
                  <div key={p.slug} className="menu-item flex w-[70vw] shrink-0 snap-center md:w-[40vw] lg:block lg:w-[min(44.8vh,432px)]" data-chapter={gi} data-n={idx + 1}>
                    <BakeCard
                      p={p}
                      index={idx}
                      total={total}
                      className="flex h-full w-full flex-col lg:h-auto"
                      imgClass="min-h-0 flex-1 lg:h-[min(56vh,540px)] lg:flex-none"
                      sizes="(min-width: 1024px) 432px, 70vw"
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
