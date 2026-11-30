"use client";

import { useEffect, useRef, useState } from "react";
import { products, type Product } from "@/data/products";
import { useBox, rupees } from "@/lib/box";
import { sized } from "@/lib/site";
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

/** random spread, for the tumble (event-time only) */
const jitter = (n: number) => (Math.random() - 0.5) * n;

/**
 * Build your box. A Citta Comida gift box sits open; drag bakes off the shelf and drop them in
 * (or just tap them). Each one tumbles in, the lid bounces, the total adds up, and the box goes to
 * us on WhatsApp in one tap. Same box as the button in the corner.
 */
export default function BuildBox() {
  const box = useBox();
  const giftRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);
  const [fine, setFine] = useState(false);
  const justDragged = useRef(false);
  const drag = useRef<{ p: Product; ghost: HTMLImageElement; sx: number; sy: number; moved: boolean; from: HTMLElement } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setFine(window.matchMedia("(pointer: fine)").matches), 0);
    return () => clearTimeout(t);
  }, []);

  const overBox = (x: number, y: number) => {
    const r = giftRef.current?.getBoundingClientRect();
    return !!r && x > r.left - 30 && x < r.right + 30 && y > r.top - 60 && y < r.bottom + 20;
  };

  // a token tumbles from (x, y) into the box, then the box takes it
  const dropIn = (p: Product, from: DOMRect) => {
    const gift = giftRef.current;
    if (!gift) return box.add(p.slug);
    const g = gift.getBoundingClientRect();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) {
      const el = document.createElement("img");
      el.src = sized(p.image, 200);
      el.alt = "";
      const size = 84;
      Object.assign(el.style, {
        position: "fixed",
        left: `${from.left + from.width / 2 - size / 2}px`,
        top: `${from.top + from.height / 2 - size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "999px",
        border: "4px solid #fbf6ee",
        objectFit: "cover",
        zIndex: "90",
        pointerEvents: "none",
      } as CSSStyleDeclaration);
      document.body.appendChild(el);
      const tx = g.left + g.width / 2 - (from.left + from.width / 2) + jitter(1) * g.width * 0.4;
      const ty = g.top + g.height * 0.25 - (from.top + from.height / 2);
      el.animate(
        [
          { transform: "translate(0,0) rotate(0deg) scale(1)" },
          { transform: `translate(${tx * 0.6}px, ${ty * 0.6 - 140}px) rotate(${jitter(1) * 220}deg) scale(1)`, offset: 0.5 },
          { transform: `translate(${tx}px, ${ty}px) rotate(${jitter(1) * 360}deg) scale(.55)`, opacity: 0.2 },
        ],
        { duration: 700, easing: "cubic-bezier(.45,0,.35,1)" },
      ).onfinish = () => el.remove();
    }
    setTimeout(
      () => {
        box.add(p.slug);
        lidRef.current?.animate(
          [{ transform: "rotateX(62deg)" }, { transform: "rotateX(80deg)" }, { transform: "rotateX(55deg)" }, { transform: "rotateX(62deg)" }],
          { duration: 520, easing: "ease-out" },
        );
        gift.animate([{ transform: "scale(1)" }, { transform: "scale(1.04, .96)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
      },
      still ? 0 : 640,
    );
  };

  // drag a bake off the shelf (desktop); taps always work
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
      width: "96px",
      height: "96px",
      borderRadius: "999px",
      border: "4px solid #fbf6ee",
      objectFit: "cover",
      zIndex: "90",
      pointerEvents: "none",
      opacity: "0",
      boxShadow: "0 24px 40px -14px rgba(42,26,20,.45)",
      transform: `translate(${e.clientX - 48}px, ${e.clientY - 48}px) rotate(-6deg)`,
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
    d.ghost.style.transform = `translate(${e.clientX - 48}px, ${e.clientY - 48}px) rotate(${(e.clientX - d.sx) * 0.05}deg)`;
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
      const r = new DOMRect(e.clientX - 48, e.clientY - 48, 96, 96);
      d.ghost.remove();
      dropIn(d.p, r);
    } else if (d.moved) {
      // not in the box: it flies back to the shelf
      const r = d.from.getBoundingClientRect();
      d.ghost.animate([{ transform: d.ghost.style.transform }, { transform: `translate(${r.left + r.width / 2 - 48}px, ${r.top + r.height / 2 - 48}px)`, opacity: 0 }], {
        duration: 350,
        easing: "ease-in",
      }).onfinish = () => d.ghost.remove();
    } else {
      d.ghost.remove();
    }
    d.moved = false;
  };

  const peek = box.lines.slice(-6);

  return (
    <section id="build" aria-labelledby="build-title" className="relative overflow-hidden bg-cream py-20 text-cocoa md:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_75%_60%,rgba(142,27,27,0.10),transparent_70%)]" />
      <div className="wrap relative">
        <div className="max-w-2xl">
          <p className="text-[14px] font-semibold uppercase tracking-[0.24em] text-crimson">The fun part</p>
          <h2 id="build-title" className="font-display mt-3 text-[clamp(3rem,7vw,6.6rem)] leading-[0.9]">
            Build your <span className="font-display-italic text-crimson">box.</span>
          </h2>
          <p className="mt-4 max-w-md text-[17px] text-cocoa/70">
            {fine ? "Drag bakes into the gift box, or just click them." : "Tap a bake to drop it into the gift box."} Then send the whole box to us on
            WhatsApp.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* the shelf */}
          <ul className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:col-span-7 lg:gap-x-5">
            {SHELF.map((p) => {
              const qty = box.lines.find((l) => l.slug === p.slug)?.qty ?? 0;
              return (
                <li key={p.slug} className="flex flex-col items-center text-center">
                  <div className="relative aspect-square w-full max-w-[120px]">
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
                        dropIn(p, e.currentTarget.getBoundingClientRect());
                      }}
                      aria-label={qty ? `Put another ${p.name} in the box (${qty} in it)` : `Put ${p.name} in the box`}
                      className={`group relative h-full w-full rounded-full border-[5px] shadow-[0_18px_30px_-16px_rgba(42,26,20,0.55)] transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:rotate-3 active:scale-95 md:cursor-grab ${
                        qty ? "border-gold" : "border-white"
                      }`}
                      style={{ touchAction: fine ? "none" : "manipulation" }}
                    >
                      <img src={sized(p.image, 300)} alt="" draggable={false} className="h-full w-full rounded-full object-cover" />
                      <span
                        className={`absolute -right-1 -top-1 flex h-8 min-w-8 items-center justify-center rounded-full px-1.5 font-bold text-cream shadow-md transition-colors ${
                          qty ? "bg-cocoa text-[15px] tabular-nums" : "bg-crimson text-lg"
                        }`}
                      >
                        {qty ? `×${qty}` : "+"}
                      </span>
                    </button>
                    {qty > 0 && (
                      <button
                        type="button"
                        onClick={() => box.setQty(p.slug, qty - 1)}
                        aria-label={qty === 1 ? `Take ${p.name} out of the box` : `One less ${p.name}`}
                        className="absolute -left-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full border border-cocoa/15 bg-white text-xl font-bold leading-none text-crimson shadow-md transition-transform hover:scale-110 active:scale-90"
                      >
                        −
                      </button>
                    )}
                  </div>
                  <span className="mt-2.5 text-[14px] font-semibold leading-tight">{p.name}</span>
                  <span className="text-[13px] text-cocoa/55">{qty ? `${qty} in your box · ${p.price}` : p.price}</span>
                </li>
              );
            })}
          </ul>

          {/* the gift box */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative mt-10 w-[min(82vw,380px)] [perspective:900px]">
              {/* the lid, hinged open at the back */}
              <div
                ref={lidRef}
                aria-hidden="true"
                className="absolute -top-[46%] left-[-4%] z-0 h-[58%] w-[108%] origin-bottom rounded-[6px] bg-crimson-deep shadow-inner"
                style={{ transform: "rotateX(62deg)" }}
              >
                <span className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gold/80" />
              </div>
              <div
                ref={giftRef}
                className={`relative z-10 aspect-[5/3.4] w-full rounded-[6px] bg-crimson shadow-[0_40px_80px_-30px_rgba(42,26,20,0.45)] transition-[box-shadow,outline-color] duration-200 ${
                  over ? "outline outline-4 outline-offset-4 outline-gold" : "outline outline-0 outline-transparent"
                }`}
              >
                {/* what's inside, peeking over the rim */}
                <div className="absolute inset-x-5 -top-8 flex h-16 items-end justify-center" aria-hidden="true">
                  {peek.map((l, i) => (
                    <img
                      key={l.slug}
                      src={sized(l.p.image, 160)}
                      alt=""
                      className="-mx-2 h-14 w-14 rounded-full border-[3px] border-white object-cover shadow-md"
                      style={{ transform: `rotate(${(i - peek.length / 2) * 9}deg) translateY(${Math.abs(i - peek.length / 2) * 4}px)` }}
                    />
                  ))}
                </div>
                <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gold/80" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="rounded-full bg-crimson px-4 py-2">
                    <Hibiscus className="mx-auto h-10 w-10 text-gold" draw={false} strokeWidth={4} />
                  </span>
                </div>
                <p className="absolute bottom-3 left-4 text-[13px] font-semibold uppercase tracking-[0.2em] text-gold/90">Citta Comida</p>
                <p className="absolute bottom-3 right-4 text-[13px] text-cream/85" aria-live="polite">
                  {box.count} {box.count === 1 ? "bake" : "bakes"}
                </p>
              </div>
            </div>

            <div className="mt-8 w-full max-w-[380px] text-center">
              <p className="text-[15px] text-cocoa/60">Your box, estimated from</p>
              <p className="font-display text-6xl text-crimson tabular-nums">{rupees(box.total)}</p>
              <p className="mt-1 text-[13px] text-cocoa/45">Starting prices; we confirm sizes and the total on WhatsApp.</p>
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={box.count ? box.orderUrl : undefined}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={!box.count}
                  className={`btn w-full !bg-[#1f9d55] text-white hover:!bg-[#178046] ${box.count ? "" : "pointer-events-none opacity-40"}`}
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Send my box on WhatsApp
                </a>
                <button type="button" onClick={() => box.setOpen(true)} className="btn border border-cocoa/25 text-cocoa hover:border-cocoa">
                  See what&apos;s in it
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
