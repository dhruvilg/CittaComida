"use client";

import { useEffect, useRef, useState } from "react";
import { products, type Product } from "@/data/products";
import { useBox, rupees, type BoxLine } from "@/lib/box";
import { sized } from "@/lib/site";
import { gsap } from "@/lib/motion";
import { WhatsAppIcon } from "../icons";
import Hibiscus from "../Hibiscus";

const SHELF = [
  "black-dark-forest",
  "chocolate-cheesecake",
  "korean-garlic-bun",
  "tiramisu",
  "brownie",
  "babka",
  "see-salt-cookies",
  "lemon-raspberry-cheesecake",
  "pesto-pinwheels",
  "cupcakes",
  "baked-vada-pav",
  "hazelnut-spread-jar",
].map((s) => products.find((p) => p.slug === s)!);

const SIZES = [4, 6, 9, 12];
const COLS: Record<number, number> = { 4: 2, 6: 3, 9: 3, 12: 4 };

/** event-time randomness only */
const rand = (n: number) => (Math.random() - 0.5) * n;

/**
 * Lay the box's contents into slots. Slots keep their place: taking a bake out leaves its slot empty
 * and the next bake fills the first empty slot. Bakes added anywhere else on the page (menu, reel)
 * appear in the next free slots too.
 */
function pack(order: (string | null)[], lines: BoxLine[]) {
  const left = new Map(lines.map((l) => [l.slug, l.qty]));
  const out = order.map((s) => {
    if (!s) return null;
    const n = left.get(s) ?? 0;
    if (n <= 0) return null;
    left.set(s, n - 1);
    return s;
  });
  for (const l of lines) {
    let n = left.get(l.slug) ?? 0;
    while (n-- > 0) {
      const hole = out.indexOf(null);
      if (hole >= 0) out[hole] = l.slug;
      else out.push(l.slug);
    }
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

/**
 * Pack your box. An open bakery box, seen from above, with a paper cup in every slot; it stays on
 * screen while you swipe the shelf. Tap a bake and it arcs into the next cup; tap a bake in the box
 * to take it out. Fill every cup and the lid swings shut, the gold ribbon ties itself and the bow
 * pops. Choose a box of 4, 6, 9 or 12. It is the same box as the button in the corner.
 */
export default function BuildBox() {
  const box = useBox();
  const [order, setOrder] = useState<(string | null)[]>([]);
  const [chosen, setChosen] = useState(6);
  const [fine, setFine] = useState(false);
  const [over, setOver] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const justDragged = useRef(false);
  const drag = useRef<{ p: Product; ghost: HTMLImageElement; sx: number; sy: number; moved: boolean; from: HTMLElement } | null>(null);

  const slots = pack(order, box.lines);
  const count = slots.filter(Boolean).length;
  const fit = SIZES.find((s) => s >= slots.length) ?? 12;
  const size = chosen >= slots.length ? chosen : fit;
  const cols = COLS[size];
  const extra = Math.max(0, slots.length - 12);
  const packed = count > 0 && count >= size;

  useEffect(() => {
    const t = setTimeout(() => setFine(window.matchMedia("(pointer: fine)").matches), 0);
    return () => clearTimeout(t);
  }, []);

  // the lid: swings shut when every cup is full, the ribbon ties itself, the bow pops
  useEffect(() => {
    const lid = lidRef.current;
    if (!lid) return;
    const q = gsap.utils.selector(lid);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!packed) {
      gsap.to(lid, { rotateX: -105, autoAlpha: 0, duration: still ? 0 : 0.45, ease: "power2.in" });
      return;
    }
    const tl = gsap.timeline();
    tl.fromTo(lid, { rotateX: -105, autoAlpha: 0 }, { rotateX: 0, autoAlpha: 1, duration: 0.75, ease: "power3.inOut" })
      .fromTo(q(".rib-h"), { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, 0.65)
      .fromTo(q(".rib-v"), { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: "power2.out" }, 0.75)
      .fromTo(q(".bow"), { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.7, ease: "elastic.out(1, 0.45)" }, 1.05)
      .fromTo(q(".lid-note"), { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4 }, 1.25);
    // a puff of hibiscus petals
    q(".petal").forEach((el, i) => {
      const a = (i / 10) * Math.PI * 2 + rand(0.5);
      const d = 110 + rand(80);
      tl.fromTo(
        el,
        { x: 0, y: 0, scale: 0.4, rotate: 0, autoAlpha: 1 },
        { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, scale: 1, rotate: rand(400), autoAlpha: 0, duration: 1.1, ease: "power2.out" },
        1.1,
      );
    });
    if (still) tl.progress(1);
    return () => {
      tl.kill();
    };
  }, [packed]);

  /** a bake arcs from where it was picked up into its cup */
  const addFrom = (p: Product, from: DOMRect) => {
    const holes = slots.slice(0, size).indexOf(null);
    let target = holes >= 0 ? holes : slots.length;
    if (packed && size < 12) {
      const next = SIZES.find((s) => s > size)!;
      setChosen(next);
      target = slots.length;
    }
    const next = [...slots];
    next[target] = p.slug;
    setOrder(next);
    box.add(p.slug);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const slot = slotRefs.current[target];
    const to = (slot ?? boxRef.current)?.getBoundingClientRect();
    if (!to) return;
    const s0 = Math.min(from.width, 96);
    const s1 = slot ? to.width * 0.72 : 60;
    const el = document.createElement("img");
    el.src = sized(p.image, 200);
    el.alt = "";
    Object.assign(el.style, {
      position: "fixed",
      left: `${from.left + from.width / 2 - s0 / 2}px`,
      top: `${from.top + from.height / 2 - s0 / 2}px`,
      width: `${s0}px`,
      height: `${s0}px`,
      borderRadius: "999px",
      border: "3px solid #fff",
      objectFit: "cover",
      zIndex: "90",
      pointerEvents: "none",
      boxShadow: "0 20px 30px -12px rgba(42,26,20,.5)",
    } as CSSStyleDeclaration);
    document.body.appendChild(el);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const k = s1 / s0;
    el.animate(
      [
        { transform: "translate(0,0) rotate(0deg) scale(1)" },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) rotate(${rand(160)}deg) scale(${1.15})`, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(${k})` },
      ],
      { duration: 560, easing: "cubic-bezier(.5,0,.3,1)" },
    ).onfinish = () => {
      el.remove();
      boxRef.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.025, .975)" }, { transform: "scale(1)" }], { duration: 300, easing: "ease-out" });
    };
  };

  /** tap a bake in the box: it hops out and the cup is free again */
  const takeOut = (i: number, el: HTMLElement) => {
    const slug = slots[i];
    if (!slug) return;
    const done = () => {
      const next = [...slots];
      next[i] = null;
      setOrder(next);
      const qty = box.lines.find((l) => l.slug === slug)?.qty ?? 0;
      box.setQty(slug, qty - 1);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    el.animate(
      [
        { transform: "translateY(0) scale(1)", opacity: 1 },
        { transform: "translateY(-26px) scale(1.12)", opacity: 1, offset: 0.4 },
        { transform: "translateY(-60px) scale(.4)", opacity: 0 },
      ],
      { duration: 300, easing: "ease-in", fill: "forwards" },
    ).onfinish = done;
  };

  // drag a bake off the shelf (mouse); taps always work
  const overBox = (x: number, y: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    return !!r && x > r.left - 30 && x < r.right + 30 && y > r.top - 40 && y < r.bottom + 30;
  };
  const onDown = (e: React.PointerEvent<HTMLButtonElement>, p: Product) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    const from = e.currentTarget;
    const ghost = document.createElement("img");
    ghost.src = sized(p.image, 200);
    ghost.alt = "";
    Object.assign(ghost.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "88px",
      height: "88px",
      borderRadius: "999px",
      border: "3px solid #fff",
      objectFit: "cover",
      zIndex: "90",
      pointerEvents: "none",
      opacity: "0",
      boxShadow: "0 24px 40px -14px rgba(42,26,20,.45)",
      transform: `translate(${e.clientX - 44}px, ${e.clientY - 44}px)`,
    } as CSSStyleDeclaration);
    document.body.appendChild(ghost);
    drag.current = { p, ghost, sx: e.clientX, sy: e.clientY, moved: false, from };
    from.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) {
      d.moved = true;
      d.ghost.style.opacity = "1";
      d.from.style.opacity = "0.35";
    }
    d.ghost.style.transform = `translate(${e.clientX - 44}px, ${e.clientY - 44}px) rotate(${(e.clientX - d.sx) * 0.05}deg)`;
    setOver(d.moved && overBox(e.clientX, e.clientY));
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    justDragged.current = d.moved;
    d.from.style.opacity = "";
    setOver(false);
    if (d.moved && overBox(e.clientX, e.clientY)) {
      d.ghost.remove();
      addFrom(d.p, new DOMRect(e.clientX - 44, e.clientY - 44, 88, 88));
    } else if (d.moved) {
      const r = d.from.getBoundingClientRect();
      d.ghost.animate([{ transform: d.ghost.style.transform }, { transform: `translate(${r.left + r.width / 2 - 44}px, ${r.top + r.height / 2 - 44}px)`, opacity: 0 }], {
        duration: 350,
        easing: "ease-in",
      }).onfinish = () => d.ghost.remove();
    } else {
      d.ghost.remove();
    }
    d.moved = false;
  };

  const firstHole = slots.slice(0, size).indexOf(null) >= 0 ? slots.slice(0, size).indexOf(null) : slots.length;

  return (
    <section id="build" aria-labelledby="build-title" className="relative overflow-hidden bg-cream pb-16 pt-12 text-cocoa md:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_75%_60%,rgba(142,27,27,0.08),transparent_70%)]" />
      <div className="wrap relative grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-14">
        {/* words and the shelf */}
        <div className="lg:col-span-6">
          <p className="text-[14px] font-semibold uppercase tracking-[0.24em] text-crimson">The fun part</p>
          <h2 id="build-title" className="font-display mt-3 text-[clamp(2.8rem,6.4vw,6rem)] leading-[0.9]">
            Pack your <span className="font-display-italic text-crimson">box.</span>
          </h2>
          <p className="mt-3 max-w-md text-[16px] text-cocoa/70 md:text-[17px]">
            {fine ? "Drag a bake into a cup, or just click it." : "Tap a bake to drop it into the box."} Tap one in the box to take it out. Fill every cup and
            we tie it up.
          </p>

          {/* the shelf: swipe on a phone, a grid on a big screen */}
          <ul className="no-scrollbar -mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 pt-3 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-4 lg:gap-x-5 lg:gap-y-7 lg:overflow-visible lg:px-0">
            {SHELF.map((p) => {
              const qty = box.lines.find((l) => l.slug === p.slug)?.qty ?? 0;
              return (
                <li key={p.slug} className="flex w-[84px] shrink-0 snap-start flex-col items-center text-center lg:w-auto">
                  <div className="relative aspect-square w-full max-w-[104px]">
                    <button
                      type="button"
                      onPointerDown={(e) => onDown(e, p)}
                      onPointerMove={onMove}
                      onPointerUp={onUp}
                      onClick={(e) => {
                        if (justDragged.current) {
                          justDragged.current = false;
                          return;
                        }
                        addFrom(p, e.currentTarget.getBoundingClientRect());
                      }}
                      aria-label={qty ? `Put another ${p.name} in the box (${qty} in it)` : `Put ${p.name} in the box`}
                      className={`relative h-full w-full rounded-full border-[4px] shadow-[0_14px_24px_-14px_rgba(42,26,20,0.55)] transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:rotate-3 active:scale-90 md:cursor-grab ${
                        qty ? "border-gold" : "border-white"
                      }`}
                      style={{ touchAction: fine ? "none" : "manipulation" }}
                    >
                      <img src={sized(p.image, 300)} alt="" draggable={false} className="h-full w-full rounded-full object-cover" />
                      <span
                        className={`absolute -right-1 -top-1 flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-[14px] font-bold text-cream shadow-md ${
                          qty ? "bg-cocoa tabular-nums" : "bg-crimson text-base"
                        }`}
                      >
                        {qty ? `×${qty}` : "+"}
                      </span>
                    </button>
                  </div>
                  <span className="mt-2 text-[13px] font-semibold leading-tight lg:text-[14px]">{p.name}</span>
                  <span className="text-[12px] text-cocoa/55 lg:text-[13px]">{p.price}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* the box */}
        <div className="flex flex-col items-center lg:sticky lg:top-24 lg:col-span-6 lg:self-start">
          <div role="group" aria-label="Box size" className="flex gap-2">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                disabled={s < count}
                onClick={() => {
                  setOrder(slots.filter(Boolean));
                  setChosen(s);
                }}
                className={`flex min-h-11 items-center rounded-full border px-4 text-[14px] font-semibold transition-colors disabled:opacity-30 ${
                  size === s ? "border-crimson bg-crimson text-cream" : "border-cocoa/20 text-cocoa hover:border-cocoa/50"
                }`}
              >
                {s === 4 ? "Box of 4" : s}
              </button>
            ))}
          </div>

          <div className="relative mt-5 w-full max-w-[min(100%,440px)] [perspective:1200px]">
            <div
              ref={boxRef}
              className={`relative rounded-[16px] bg-crimson p-2.5 shadow-[0_36px_70px_-30px_rgba(142,27,27,0.65)] transition-[outline-color] duration-200 sm:p-3 ${
                over ? "outline outline-4 outline-offset-4 outline-gold" : "outline outline-0 outline-transparent"
              }`}
            >
              <span aria-hidden="true" className="absolute inset-x-4 top-[3px] h-px bg-gold/40" />
              {/* the cardboard insert with a paper cup in each slot */}
              <div className="grid gap-1.5 rounded-[10px] bg-[#d9c29c] p-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} aria-live="polite">
                {Array.from({ length: size }).map((_, i) => {
                  const slug = slots[i];
                  const p = slug ? products.find((x) => x.slug === slug) : null;
                  return (
                    <div
                      key={i}
                      ref={(n) => {
                        slotRefs.current[i] = n;
                      }}
                      className="relative aspect-square rounded-[6px] bg-[#ecdcbf] shadow-[inset_0_2px_6px_rgba(90,60,30,0.25)]"
                    >
                      {/* crimped paper cup */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-[9%] rounded-full shadow-[0_2px_4px_rgba(90,60,30,0.2)]"
                        style={{ background: "repeating-conic-gradient(#fffaf2 0deg 7deg, #efe2cc 7deg 14deg)" }}
                      />
                      <span aria-hidden="true" className="absolute inset-[17%] rounded-full bg-[#fbf3e6]" />
                      {!p && i === firstHole && !packed && (
                        <span aria-hidden="true" className="absolute inset-[30%] animate-pulse rounded-full border-2 border-dashed border-crimson/35 motion-reduce:animate-none" />
                      )}
                      {p && (
                        <button
                          key={p.slug}
                          type="button"
                          onClick={(e) => takeOut(i, e.currentTarget)}
                          aria-label={`Take ${p.name} out of the box`}
                          className="slot-land absolute inset-[13%] overflow-hidden rounded-full border-[3px] border-white shadow-[0_8px_14px_-6px_rgba(42,26,20,0.6)]"
                        >
                          <img src={sized(p.image, 240)} alt="" className="h-full w-full object-cover" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {extra > 0 && (
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-cocoa px-3 py-1 text-[13px] font-semibold text-cream">+{extra} more on the side</span>
              )}
            </div>

            {/* the lid: hinged at the back, swings shut over a full box */}
            <div
              ref={lidRef}
              aria-hidden={!packed}
              className="invisible absolute inset-0 origin-top rounded-[16px] bg-crimson shadow-[0_36px_70px_-30px_rgba(142,27,27,0.65)] [backface-visibility:hidden]"
              style={{ transform: "rotateX(-105deg)" }}
            >
              <span className="absolute inset-2.5 rounded-[10px] border border-gold/30" />
              <span className="rib-h absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 bg-gold shadow-[0_1px_0_rgba(0,0,0,0.15)]" />
              <span className="rib-v absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gold shadow-[1px_0_0_rgba(0,0,0,0.15)]" />
              <svg viewBox="0 0 120 80" className="bow absolute left-1/2 top-1/2 h-24 w-36 sm:h-28 sm:w-40 -translate-x-1/2 -translate-y-1/2 drop-shadow-md" aria-hidden="true">
                <path d="M60 40 C 40 10, 6 8, 10 32 C 13 52, 42 50, 60 40 Z" fill="#c9a24e" stroke="#a9832f" strokeWidth="2" />
                <path d="M60 40 C 80 10, 114 8, 110 32 C 107 52, 78 50, 60 40 Z" fill="#c9a24e" stroke="#a9832f" strokeWidth="2" />
                <path d="M56 44 L 40 76 L 50 72 L 58 78 Z M64 44 L 80 76 L 70 72 L 62 78 Z" fill="#b8913e" />
                <circle cx="60" cy="40" r="9" fill="#d8b360" stroke="#a9832f" strokeWidth="2" />
              </svg>
              <div className="absolute left-4 top-4 flex items-center gap-2 text-gold">
                <Hibiscus className="h-7 w-7" draw={false} strokeWidth={4} />
                <span className="text-[12px] font-semibold uppercase tracking-[0.22em]">Citta Comida</span>
              </div>
              <p className="lid-note absolute inset-x-0 bottom-4 text-center text-[15px] font-semibold text-cream">
                Packed! {count} bakes · from {rupees(box.total)}
              </p>
              {Array.from({ length: 10 }).map((_, i) => (
                <svg key={i} viewBox="0 0 20 30" className="petal absolute left-1/2 top-1/2 h-5 w-4 text-[#f2a9a0] opacity-0" fill="currentColor" aria-hidden="true">
                  <path d="M10 30 C 2 22, 0 10, 6 3 C 9 0, 12 0, 14 3 C 20 10, 18 22, 10 30 Z" />
                </svg>
              ))}
            </div>
          </div>

          <div className="mt-6 w-full max-w-[440px]">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[15px] text-cocoa/70" aria-live="polite">
                {packed ? (
                  <span className="font-semibold text-crimson">Box of {size}, packed</span>
                ) : (
                  <>
                    <span className="font-semibold text-cocoa">{count}</span> of {size} cups filled
                  </>
                )}
              </p>
              <p className="font-display text-4xl text-crimson tabular-nums">{rupees(box.total)}</p>
            </div>
            <p className="mt-0.5 text-right text-[12px] text-cocoa/45">Starting prices; we confirm sizes and the total on WhatsApp.</p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={count ? box.orderUrl : undefined}
                target="_blank"
                rel="noreferrer"
                aria-disabled={!count}
                className={`btn flex-1 !bg-[#1f9d55] text-white hover:!bg-[#178046] ${count ? "" : "pointer-events-none opacity-40"}`}
              >
                <WhatsAppIcon className="h-5 w-5" />
                Send my box on WhatsApp
              </a>
              {packed && size < 12 ? (
                <button
                  type="button"
                  onClick={() => {
                    setOrder(slots.filter(Boolean));
                    setChosen(SIZES.find((s) => s > size)!);
                  }}
                  className="btn btn-quiet"
                >
                  Bigger box
                </button>
              ) : (
                count > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrder([]);
                      box.clear();
                    }}
                    className="btn btn-quiet"
                  >
                    Empty it
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
