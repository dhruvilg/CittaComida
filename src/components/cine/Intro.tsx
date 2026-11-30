"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { WA_URL, sized, srcSet } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { WhatsAppIcon } from "../icons";
import AddToBox from "../box/AddToBox";

const df = products.find((p) => p.slug === "black-dark-forest")!;
const PHOTO = df.imageAlt ?? df.image; // the close-up, 700 x 1048

/**
 * The opening. Our Dark Forest sits under a sheet of glossy ganache; rub it away (mouse or finger)
 * and cocoa dust falls where you touch. Clear enough of it and the rest melts off, and the cake
 * is yours to add to a box. Keyboard and reduced-motion users get a "Show me the cake" button.
 */
export default function Intro() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLCanvasElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const revealRef = useRef<() => void>(() => {});

  // the ganache sheet and the brush
  useEffect(() => {
    const f = frame.current;
    const cv = cover.current;
    const dc = dust.current;
    if (!f || !cv || !dc) return;
    const ctx = cv.getContext("2d")!;
    const dctx = dc.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let W = 0;
    let H = 0;
    const COLS = 24;
    const ROWS = 36;
    let cleared = new Uint8Array(COLS * ROWS);
    let done = false;

    const paint = () => {
      W = f.clientWidth;
      H = f.clientHeight;
      for (const c of [cv, dc]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      // deep couverture, lit from the top left
      const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
      g.addColorStop(0, "#3a1c10");
      g.addColorStop(0.45, "#22100a");
      g.addColorStop(1, "#140805");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // fine texture
      for (let i = 0; i < (W * H) / 90; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,220,190,0.025)" : "rgba(0,0,0,0.05)";
        ctx.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4);
      }
      // glossy highlights: soft curved sheens
      ctx.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const y = H * (0.08 + i * 0.13) + Math.random() * 20;
        const grad = ctx.createLinearGradient(0, y, W, y);
        grad.addColorStop(0, "rgba(255,225,200,0)");
        grad.addColorStop(0.5, `rgba(255,225,200,${0.05 + Math.random() * 0.07})`);
        grad.addColorStop(1, "rgba(255,225,200,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 6 + Math.random() * 22;
        ctx.beginPath();
        ctx.moveTo(-20, y);
        ctx.bezierCurveTo(W * 0.3, y - 40 - Math.random() * 40, W * 0.7, y + 40 + Math.random() * 40, W + 20, y - 10);
        ctx.stroke();
      }
      // a bright specular streak
      const s = ctx.createRadialGradient(W * 0.28, H * 0.18, 4, W * 0.28, H * 0.18, W * 0.5);
      s.addColorStop(0, "rgba(255,236,214,0.22)");
      s.addColorStop(1, "rgba(255,236,214,0)");
      ctx.fillStyle = s;
      ctx.fillRect(0, 0, W, H);
      // a gold hibiscus pressed into the chocolate, and the instruction
      ctx.save();
      ctx.translate(W / 2, H * 0.44);
      ctx.strokeStyle = "rgba(201,162,78,0.55)";
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 5; k++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -W * 0.07, W * 0.045, W * 0.075, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(201,162,78,0.85)";
      ctx.textAlign = "center";
      ctx.font = `600 ${Math.round(W * 0.034)}px "Hanken Grotesk Variable", sans-serif`;
      ctx.fillText("R U B   T H E   G A N A C H E", W / 2, H * 0.62);
      ctx.fillStyle = "rgba(251,246,238,0.75)";
      ctx.font = `italic ${Math.round(W * 0.06)}px "Instrument Serif", serif`;
      ctx.fillText("to see what's underneath", W / 2, H * 0.68);
      cleared = new Uint8Array(COLS * ROWS);
    };

    type Dust = { x: number; y: number; vx: number; vy: number; r: number; life: number; c: string };
    const motes: Dust[] = [];
    let raf = 0;
    const dustTick = () => {
      dctx.clearRect(0, 0, W, H);
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.vy += 0.12;
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.018;
        if (m.life <= 0 || m.y > H + 10) {
          motes.splice(i, 1);
          continue;
        }
        dctx.globalAlpha = Math.min(1, m.life * 1.5);
        dctx.fillStyle = m.c;
        dctx.beginPath();
        dctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        dctx.fill();
      }
      dctx.globalAlpha = 1;
      raf = motes.length ? requestAnimationFrame(dustTick) : 0;
    };
    const shed = (x: number, y: number, n: number) => {
      if (still) return;
      const cols = ["#3a1c10", "#5b2f1b", "#22100a", "#7a4a2c", "#c9a24e"];
      for (let i = 0; i < n && motes.length < 400; i++) {
        motes.push({
          x: x + (Math.random() - 0.5) * 30,
          y: y + (Math.random() - 0.5) * 30,
          vx: (Math.random() - 0.5) * 2.4,
          vy: -Math.random() * 2,
          r: Math.random() * 2.4 + 0.6,
          life: 0.8 + Math.random() * 0.5,
          c: cols[(Math.random() * cols.length) | 0],
        });
      }
      if (!raf) raf = requestAnimationFrame(dustTick);
    };

    const brush = (x0: number, y0: number, x1: number, y1: number) => {
      const r = Math.max(30, W * 0.1);
      ctx.globalCompositeOperation = "destination-out";
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * 0.35)));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + ((x1 - x0) * i) / steps;
        const y = y0 + ((y1 - y0) * i) / steps;
        const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        // mark the grid cells under the brush as cleared
        const cx = Math.floor((x / W) * COLS);
        const cy = Math.floor((y / H) * ROWS);
        const rc = Math.ceil((r * 0.6 * COLS) / W);
        for (let a = -rc; a <= rc; a++)
          for (let b = -rc; b <= rc; b++) {
            const gx = cx + a;
            const gy = cy + b;
            if (gx >= 0 && gy >= 0 && gx < COLS && gy < ROWS) cleared[gy * COLS + gx] = 1;
          }
      }
      shed(x1, y1, Math.min(10, 2 + Math.round(Math.hypot(x1 - x0, y1 - y0) / 6)));
      const pct = cleared.reduce((n, v) => n + v, 0) / cleared.length;
      if (pct > 0.42) melt();
    };

    const melt = () => {
      if (done) return;
      done = true;
      setRevealed(true);
      if (!still) {
        for (let i = 0; i < 14; i++) setTimeout(() => shed(Math.random() * W, Math.random() * H * 0.6, 18), i * 40);
      }
      gsap.to(cv, { opacity: 0, duration: still ? 0.01 : 1.1, ease: "power2.out" });
    };
    revealRef.current = melt;

    let down = false;
    let lx = 0;
    let ly = 0;
    const pos = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const onDown = (e: PointerEvent) => {
      if (done) return;
      down = true;
      setStarted(true);
      cv.setPointerCapture(e.pointerId);
      [lx, ly] = pos(e);
      brush(lx, ly, lx, ly);
    };
    const onMove = (e: PointerEvent) => {
      if (done) return;
      // a mouse rubs just by moving over it; a finger has to touch
      if (!down && e.pointerType !== "mouse") return;
      const [x, y] = pos(e);
      if (e.pointerType === "mouse" && !down) {
        setStarted(true);
        brush(lx || x, ly || y, x, y);
      } else brush(lx, ly, x, y);
      lx = x;
      ly = y;
    };
    const onUp = () => {
      down = false;
    };
    const onLeave = () => {
      lx = 0;
      ly = 0;
    };
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("pointerleave", onLeave);

    document.fonts?.ready.then(() => !done && paint());
    paint();
    const ro = new ResizeObserver(() => !done && paint());
    ro.observe(f);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // entrance: waits for the curtain to lift, then builds the hero; then the bake word keeps changing
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ any: MQ.desktop, m: MQ.mobile }, () => {
        const words = gsap.utils.toArray<HTMLElement>(".in-word");
        gsap.set(words.slice(1), { yPercent: 110, autoAlpha: 1 });
        const cycle = gsap.timeline({ paused: true, repeat: -1, defaults: { duration: 0.6, ease: "expo.inOut" } });
        words.forEach((w, i) => {
          const nx = words[(i + 1) % words.length];
          cycle
            .to(w, { yPercent: -110 }, i * 2 + 1.6)
            .fromTo(nx, { yPercent: 110 }, { yPercent: 0, immediateRender: false }, i * 2 + 1.6);
        });

        const tl = gsap
          .timeline({ paused: true, defaults: { ease: "expo.out" }, onComplete: () => cycle.play() })
          .from(".in-char", { yPercent: 120, rotate: 8, duration: 1.2, stagger: 0.025 })
          .from(".in-frame", { clipPath: "inset(100% 0% 0% 0% round 12px)", duration: 1.5, ease: "power4.inOut" }, 0.15)
          .from(".in-frame img", { scale: 1.3, duration: 2, ease: "power3.out" }, 0.15)
          .fromTo(".in-fan-l", { xPercent: 0, rotation: 0, autoAlpha: 0 }, { xPercent: -24, rotation: -9, autoAlpha: 1, duration: 1.3, ease: "back.out(1.6)" }, 0.95)
          .fromTo(".in-fan-r", { xPercent: 0, rotation: 0, autoAlpha: 0 }, { xPercent: 24, rotation: 8, autoAlpha: 1, duration: 1.3, ease: "back.out(1.6)" }, 1.05)
          .from(".in-glow", { scale: 0.6, opacity: 0, duration: 1.8, ease: "power2.out" }, 0)
          .from(".in-fade", { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.55)
          .from(".in-band", { yPercent: 160, rotation: 0, duration: 1.2, ease: "expo.out" }, 0.9)
          .from(".in-petal", { y: -120, rotate: -90, opacity: 0, duration: 1.6, stagger: 0.12, ease: "power2.out" }, 0.4);

        // the two bakes behind the cake fan a little wider as you scroll away
        gsap.to(".in-fans", { scale: 1.06, y: -20, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });

        const play = () => tl.play();
        if (window.__ccOpened) play();
        else window.addEventListener("cc:open", play, { once: true });
        return () => window.removeEventListener("cc:open", play);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const chars = (text: string) =>
    text.split("").map((c, i) => (
      <span key={i} className="in-char inline-block">
        {c === " " ? " " : c}
      </span>
    ));
  const line = (text: string, cls = "") => (
    <span className="block overflow-hidden pb-[0.06em]">
      <span className={`block ${cls}`} aria-hidden="true">
        {chars(text)}
      </span>
    </span>
  );

  const fan = (p: (typeof products)[number], side: "l" | "r") => (
    <div
      aria-hidden="true"
      className={`in-fan-${side} absolute inset-y-[10%] w-[72%] overflow-hidden rounded-[12px] border-[5px] border-white shadow-[0_30px_60px_-30px_rgba(42,26,20,0.55)] ${side === "l" ? "left-[14%]" : "right-[14%]"}`}
      style={{ transform: side === "l" ? "translateX(-24%) rotate(-9deg)" : "translateX(24%) rotate(8deg)" }}
    >
      <img src={sized(p.image, 600)} alt="" className="h-full w-full object-cover" />
    </div>
  );
  const babka = products.find((p) => p.slug === "babka")!;
  const lemon = products.find((p) => p.slug === "lemon-raspberry-cheesecake")!;

  const band = ["No refined sugar", "No maida", "100% eggless", "Real couverture", "Whole wheat", "Baked fresh in Andheri", "Delivered across Mumbai"];

  return (
    <section ref={root} id="top" className="relative overflow-hidden bg-cream pt-[84px] text-cocoa lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pt-[84px]">
      {/* warm light behind the cake */}
      <div aria-hidden="true" className="in-glow pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_58%,rgba(242,217,208,0.95),transparent_70%)] lg:bg-[radial-gradient(55%_55%_at_72%_55%,rgba(242,217,208,0.95),transparent_70%),radial-gradient(35%_35%_at_72%_50%,rgba(201,162,78,0.18),transparent_70%)]" />
      {/* a few petals drifting down from the logo flower */}
      {[
        "left-[8%] top-[18%] h-6 w-6 rotate-12",
        "left-[46%] top-[12%] h-4 w-4 -rotate-12",
        "right-[6%] top-[22%] h-7 w-7 rotate-45",
        "left-[38%] bottom-[14%] h-5 w-5 -rotate-45",
      ].map((c, i) => (
        <svg key={i} aria-hidden="true" viewBox="0 0 20 30" className={`in-petal pointer-events-none absolute text-crimson/25 ${c}`} fill="currentColor">
          <path d="M10 30 C 2 22, 0 10, 6 3 C 9 0, 12 0, 14 3 C 20 10, 18 22, 10 30 Z" />
        </svg>
      ))}
      <div className="wrap relative grid grid-cols-1 items-center gap-x-12 gap-y-6 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
        {/* the headline; on a phone the cake comes straight after it */}
        <div className="relative z-10 pt-4 lg:col-span-6 lg:self-end lg:pt-0">
          <p className="in-fade text-[13px] font-semibold uppercase tracking-[0.24em] text-crimson md:text-[14px]">Citta Comida · Andheri, Mumbai</p>
          <h1 className="font-display mt-3 text-[clamp(3rem,6.6vw,6.6rem)] leading-[0.9] md:mt-4" aria-label="Healthier eggless bakes from Andheri.">
            {line("Healthier")}
            <span className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
              <span className="font-display-italic block whitespace-nowrap text-crimson">
                {chars("eggless ")}
                {/* the bake keeps changing: bakes, cakes, cookies, babka, brownies */}
                <span className="relative inline-grid overflow-hidden align-bottom">
                  {["bakes", "cakes", "cookies", "babka", "brownies"].map((w, i) => (
                    <span key={w} className={`in-word col-start-1 row-start-1 inline-block ${i === 0 ? "in-char" : "invisible"}`}>
                      {w}
                    </span>
                  ))}
                </span>
              </span>
            </span>
            {line("from Andheri.")}
          </h1>
        </div>

        {/* the cake under its ganache, with two more bakes fanned out behind it */}
        <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
          <div className="relative mx-auto w-full max-w-[min(100%,calc((100svh-230px)*0.668))] max-lg:max-w-[min(72vw,300px)]">
            <div className="in-fans pointer-events-none absolute inset-0">
              {fan(babka, "l")}
              {fan(lemon, "r")}
            </div>
            <div
              ref={frame}
              className="in-frame relative aspect-[700/1048] w-full overflow-hidden rounded-[12px] border-[5px] border-white shadow-[0_40px_100px_-30px_rgba(142,27,27,0.6)]"
            >
              <img
                src={sized(PHOTO, 1200)}
                srcSet={srcSet(PHOTO, [600, 900, 1200, 1600])}
                sizes="(min-width: 1024px) 40vw, 80vw"
                alt={`Our ${df.name}: sour cherries, piped vanilla chantilly and a glossy ganache coat`}
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <canvas ref={cover} aria-hidden="true" className={`absolute inset-0 h-full w-full cursor-crosshair ${revealed ? "touch-pan-y" : "touch-none"}`} />
              <canvas ref={dust} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

              {!started && !revealed && (
                <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[44%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border-2 border-gold/60 motion-reduce:hidden" />
              )}

              {/* when the cake is out: what it is, and the box */}
              <div
                className={`absolute inset-x-2 bottom-2 rounded-[10px] bg-cream/92 p-3.5 text-cocoa shadow-lg backdrop-blur-md transition-all duration-700 sm:inset-x-4 sm:bottom-4 sm:p-4 ${
                  revealed ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
                }`}
                inert={!revealed}
              >
                <p className="font-display text-[22px] leading-tight sm:text-2xl">There it is. Our {df.name}.</p>
                <p className="text-[13px] text-cocoa-soft sm:text-[14px]">Sour cherries, vanilla chantilly · {df.price}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <AddToBox slug={df.slug} className="!min-h-11 !px-4 !text-[14px]" from={() => frame.current} />
                  <Link href={`/bakes/${df.slug}`} className="btn btn-quiet !min-h-11 !px-4 !text-[14px]">
                    See the bake
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => revealRef.current()}
              className={`in-fade min-h-11 text-[14px] font-medium text-cocoa-soft underline-offset-4 hover:text-cocoa hover:underline ${revealed ? "invisible" : ""}`}
            >
              Can&apos;t rub? Show me the cake
            </button>
          </div>
        </div>

        {/* the promise and the two ways to order */}
        <div className="relative z-10 lg:col-span-6 lg:self-start">
          <p className="in-fade max-w-md text-[17px] leading-relaxed text-cocoa-soft md:text-lg">
            No refined sugar. No maida. Real couverture. Rub the ganache off our Dark Forest, throw a few bakes around, then pack a box and send it to us on
            WhatsApp.
          </p>
          <div className="in-fade mt-6 flex flex-wrap gap-3 md:mt-8">
            <a href="#build" className="btn btn-solid">
              Pack your box
            </a>
            <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-quiet">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Order on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* a ribbon of promises running across the foot of the hero */}
      <div aria-hidden="true" className="in-band relative -mx-[5%] mt-12 w-[110%] -rotate-2 bg-crimson py-3 text-cream shadow-[0_20px_40px_-24px_rgba(142,27,27,0.7)] lg:mt-10">
        <div className="marquee flex w-max items-center">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {band.map((t) => (
                <span key={t} className="flex items-center whitespace-nowrap px-5 text-[15px] font-semibold uppercase tracking-[0.18em] md:text-[16px]">
                  {t}
                  <svg viewBox="0 0 20 30" className="ml-10 h-4 w-3 text-gold" fill="currentColor">
                    <path d="M10 30 C 2 22, 0 10, 6 3 C 9 0, 12 0, 14 3 C 20 10, 18 22, 10 30 Z" />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="h-10 lg:h-6" />
    </section>
  );
}
