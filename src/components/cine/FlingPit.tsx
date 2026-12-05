"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { products } from "@/data/products";
import { sized } from "@/lib/site";
import type * as Matter from "matter-js";

/**
 * "26 bakes. Zero eggs." The bakes drop into the section as round photo tokens. Grab one,
 * throw it, stack them; a quick tap opens that bake's page. On a phone, a drag that starts on
 * empty space still scrolls the page; one that starts on a bake picks it up.
 */
export default function FlingPit() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const [hover, setHover] = useState<{ name: string; price: string; x: number; y: number } | null>(null);
  const dropRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let disposed = false;
    let cleanup = () => {};

    import("matter-js").then((M) => {
      if (disposed) return;
      const { Engine, Bodies, Composite, Body, Query, Constraint, Vector, Sleeping } = M;
      const ctx = cv.getContext("2d")!;
      const mobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio, mobile ? 1.5 : 2);
      const engine = Engine.create({ gravity: { x: 0, y: 1.1 }, enableSleeping: true });
      let dirty = true;
      let W = 0;
      let H = 0;
      let walls: Matter.Body[] = [];

      const build = () => {
        W = el.clientWidth;
        H = el.clientHeight;
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        Composite.remove(engine.world, walls);
        const t = 200;
        walls = [
          Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
          Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
          Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
        ];
        Composite.add(engine.world, walls);
        dirty = true;
      };
      build();

      // the tokens: real photos, each a circle
      const pool = mobile ? products.slice(0, 16) : products;
      type Tok = { body: Matter.Body; img: HTMLImageElement; r: number; slug: string; name: string; price: string; sprite?: HTMLCanvasElement };
      const toks: Tok[] = [];
      const imgs = new Map<string, HTMLImageElement>();
      pool.forEach((p) => {
        const im = new Image();
        im.onload = () => {
          dirty = true;
        };
        im.src = sized(p.image, 300);
        imgs.set(p.slug, im);
      });

      const drop = () => {
        toks.splice(0).forEach((t) => Composite.remove(engine.world, t.body));
        const base = Math.max(34, Math.min(78, Math.sqrt((W * H) / pool.length) * 0.3));
        pool.forEach((p, i) => {
          const r = base * (0.85 + Math.random() * 0.35);
          const body = Bodies.circle(r + Math.random() * (W - 2 * r), -r - i * (r * 0.9) - Math.random() * 60, r, {
            restitution: 0.55,
            friction: 0.08,
            frictionAir: 0.008,
            density: 0.0018,
          });
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.2);
          toks.push({ body, img: imgs.get(p.slug)!, r, slug: p.slug, name: p.name, price: p.price });
          Composite.add(engine.world, body);
        });
        dirty = true;
      };
      dropRef.current = drop;

      // drawing: each bake is painted once into its own little picture (white rim, photo), and one soft
      // shadow is painted once and reused, so a frame is only a couple of cheap image copies per bake
      const SH = 24;
      const shadow = document.createElement("canvas");
      {
        const n = 128 + SH * 2;
        shadow.width = shadow.height = n;
        const g = shadow.getContext("2d")!;
        g.shadowColor = "rgba(42,26,20,0.45)";
        g.shadowBlur = 20;
        g.shadowOffsetX = 2000;
        g.beginPath();
        g.arc(n / 2 - 2000, n / 2, 64, 0, Math.PI * 2);
        g.fill();
      }
      const spriteOf = (t: Tok) => {
        if (t.sprite) return t.sprite;
        if (!(t.img.complete && t.img.naturalWidth)) return null;
        const n = Math.ceil(t.r * 2 * dpr);
        const c = document.createElement("canvas");
        c.width = c.height = n;
        const g = c.getContext("2d")!;
        g.scale(dpr, dpr);
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(t.r, t.r, t.r, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(t.r, t.r, t.r - 4, 0, Math.PI * 2);
        g.clip();
        const s = (t.r * 2) / Math.min(t.img.naturalWidth, t.img.naturalHeight);
        g.drawImage(t.img, t.r - (t.img.naturalWidth * s) / 2, t.r - (t.img.naturalHeight * s) / 2, t.img.naturalWidth * s, t.img.naturalHeight * s);
        t.sprite = c;
        dirty = true;
        return c;
      };
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        for (const t of toks) {
          const { x, y } = t.body.position;
          if (y < -t.r * 2) continue;
          const k = (t.r * 2 + SH * 2 * (t.r / 64)) / shadow.width;
          ctx.drawImage(shadow, x - (shadow.width * k) / 2, y + 7 - (shadow.height * k) / 2, shadow.width * k, shadow.height * k);
        }
        for (const t of toks) {
          const { x, y } = t.body.position;
          if (y < -t.r * 2) continue;
          const sp = spriteOf(t);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(t.body.angle);
          if (sp) ctx.drawImage(sp, -t.r, -t.r, t.r * 2, t.r * 2);
          else {
            ctx.fillStyle = "#8e1b1b";
            ctx.beginPath();
            ctx.arc(0, 0, t.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      };

      // grabbing and throwing
      let grab: { c: Matter.Constraint; tok: Tok; x0: number; y0: number; t0: number; id: number } | null = null;
      const at = (cx: number, cy: number) => {
        const r = cv.getBoundingClientRect();
        return { x: cx - r.left, y: cy - r.top };
      };
      const hit = (p: { x: number; y: number }) => {
        const bodies = Query.point(
          toks.map((t) => t.body),
          p,
        );
        return bodies.length ? toks.find((t) => t.body === bodies[bodies.length - 1]) ?? null : null;
      };
      const onDown = (e: PointerEvent) => {
        const p = at(e.clientX, e.clientY);
        const tok = hit(p);
        if (!tok) return;
        const c = Constraint.create({
          pointA: p,
          bodyB: tok.body,
          pointB: Vector.sub(p, tok.body.position),
          stiffness: 0.18,
          damping: 0.08,
          length: 0,
        });
        Sleeping.set(tok.body, false);
        Composite.add(engine.world, c);
        grab = { c, tok, x0: p.x, y0: p.y, t0: performance.now(), id: e.pointerId };
        cv.setPointerCapture(e.pointerId);
        cv.style.cursor = "grabbing";
        setHover(null);
      };
      const onMove = (e: PointerEvent) => {
        const p = at(e.clientX, e.clientY);
        if (grab && e.pointerId === grab.id) {
          grab.c.pointA = p;
          return;
        }
        if (e.pointerType !== "mouse") return;
        const tok = hit(p);
        cv.style.cursor = tok ? "grab" : "default";
        setHover(tok ? { name: tok.name, price: tok.price, x: p.x, y: p.y - tok.r - 12 } : null);
      };
      const onUp = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.id) return;
        const p = at(e.clientX, e.clientY);
        const tap = Math.hypot(p.x - grab.x0, p.y - grab.y0) < 6 && performance.now() - grab.t0 < 260;
        Composite.remove(engine.world, grab.c);
        const slug = grab.tok.slug;
        grab = null;
        cv.style.cursor = "grab";
        if (tap) router.push(`/bakes/${slug}`);
      };
      // a touch that starts on a bake must not scroll the page
      const onTouchStart = (e: TouchEvent) => {
        const t = e.touches[0];
        if (t && hit(at(t.clientX, t.clientY))) e.preventDefault();
      };
      cv.addEventListener("pointerdown", onDown);
      cv.addEventListener("pointermove", onMove);
      cv.addEventListener("pointerup", onUp);
      cv.addEventListener("pointercancel", onUp);
      cv.addEventListener("pointerleave", () => setHover(null));
      cv.addEventListener("touchstart", onTouchStart, { passive: false });

      // run only while on screen; drop the bakes the first time it's seen
      let raf = 0;
      let visible = false;
      let dropped = false;
      let last = performance.now();
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(32, now - last);
        last = now;
        Engine.update(engine, dt);
        // once every bake has settled and nothing is held, stop repainting until something moves
        const moving = !!grab || toks.some((t) => !t.body.isSleeping);
        if (moving || dirty) {
          draw();
          dirty = false;
        }
      };
      const io = new IntersectionObserver(
        ([e]) => {
          visible = e.isIntersecting;
          if (visible) {
            if (!dropped) {
              dropped = true;
              drop();
              if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                for (let i = 0; i < 400; i++) Engine.update(engine, 16);
              }
            }
            last = performance.now();
            if (!raf) raf = requestAnimationFrame(loop);
          } else {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        },
        { threshold: 0.25 },
      );
      io.observe(el);
      const ro = new ResizeObserver(() => build());
      ro.observe(el);

      cleanup = () => {
        io.disconnect();
        ro.disconnect();
        cancelAnimationFrame(raf);
        cv.removeEventListener("pointerdown", onDown);
        cv.removeEventListener("pointermove", onMove);
        cv.removeEventListener("pointerup", onUp);
        cv.removeEventListener("pointercancel", onUp);
        cv.removeEventListener("touchstart", onTouchStart);
        Engine.clear(engine);
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [router]);

  return (
    <section id="play" aria-labelledby="play-title" className="relative bg-cream text-cocoa">
      <div ref={wrap} className="relative h-[78svh] min-h-[540px] overflow-hidden lg:h-[100svh] lg:min-h-[620px]">
        {/* the words sit behind the bakes */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-start px-5 pt-10 text-center lg:justify-center lg:pt-0">
          <p className="text-[14px] font-semibold uppercase tracking-[0.24em] text-crimson">Go on, play with your food</p>
          <h2 id="play-title" className="font-display mt-3 text-[clamp(3.4rem,11vw,11rem)] leading-[0.86] text-cocoa/90">
            26 bakes.
            <br />
            <span className="font-display-italic text-crimson-soft">Zero eggs.</span>
          </h2>
          <p className="mt-5 max-w-sm text-[16px] text-cocoa/60">Grab a bake and throw it. Stack them. Tap one to open it.</p>
        </div>
        <canvas ref={canvas} role="img" aria-label="Round photos of our bakes tumbling into a pile; drag to throw them, tap one to open its page" className="absolute inset-0 h-full w-full touch-pan-y" />
        {hover && (
          <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full bg-cream px-3.5 py-1.5 text-[14px] font-semibold text-cocoa shadow-lg" style={{ left: hover.x, top: hover.y }}>
            {hover.name} <span className="font-normal text-cocoa-soft">· {hover.price}</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => dropRef.current()}
          className="btn absolute bottom-6 left-1/2 z-10 -translate-x-1/2 border border-cocoa/25 bg-cream/80 text-cocoa backdrop-blur hover:border-cocoa max-md:bottom-24"
        >
          Drop them again
        </button>
      </div>
      {/* the same bakes, as links, for keyboards and screen readers */}
      <ul className="sr-only">
        {products.map((p) => (
          <li key={p.slug}>
            <a href={`/bakes/${p.slug}`}>
              {p.name}, {p.price}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
