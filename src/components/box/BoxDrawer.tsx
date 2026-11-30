"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBox, rupees } from "@/lib/box";
import { sized } from "@/lib/site";
import { WhatsAppIcon } from "../icons";

function BoxGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 12h22v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V12Z" />
      <path d="M3 8h26v4H3z" />
      <path d="M16 8v20" />
      <path d="M16 8c-2-4-7-5-7-1.5S14 8 16 8Zm0 0c2-4 7-5 7-1.5S18 8 16 8Z" />
    </svg>
  );
}

/** The floating box button and the drawer that lists what's in it. */
export default function BoxDrawer() {
  const box = useBox();
  const path = usePathname();
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // a little bounce every time something lands in the box
  useEffect(() => {
    if (!box.bump || !btn.current) return;
    btn.current.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], {
      duration: 420,
      delay: 700,
      easing: "cubic-bezier(.3,1.6,.5,1)",
    });
  }, [box.bump]);

  useEffect(() => {
    if (!box.open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && box.setOpen(false);
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [box.open, box]);

  if (path?.startsWith("/c")) return null;

  return (
    <>
      <button
        ref={btn}
        id="box-button"
        type="button"
        onClick={() => box.setOpen(true)}
        aria-label={`Your box: ${box.count} ${box.count === 1 ? "bake" : "bakes"}`}
        className="fixed bottom-4 right-4 z-[65] flex h-14 items-center gap-2.5 rounded-full bg-crimson pl-4 pr-3 text-cream md:pr-5 shadow-[0_18px_40px_-14px_rgba(142,27,27,0.55)] transition-transform hover:-translate-y-0.5 md:bottom-6 md:right-6"
      >
        <BoxGlyph className="h-6 w-6 text-gold" />
        <span className="text-[15px] font-semibold max-md:sr-only">Your box</span>
        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-cream px-2 text-[14px] font-bold text-crimson tabular-nums">
          {box.count}
        </span>
      </button>

      <div
        className={`fixed inset-0 z-[80] bg-cocoa/40 backdrop-blur-[2px] transition-opacity duration-300 ${box.open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => box.setOpen(false)}
        aria-hidden="true"
      />
      <aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Your box"
        aria-hidden={!box.open}
        className={`fixed bottom-0 right-0 top-0 z-[85] flex w-full max-w-md flex-col bg-cream text-cocoa shadow-2xl outline-none transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
          box.open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-cocoa/10 px-6 py-5">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-crimson">Your box</p>
            <p className="font-display mt-1 text-3xl">
              {box.count} {box.count === 1 ? "bake" : "bakes"}
            </p>
          </div>
          <button type="button" onClick={() => box.setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full border border-cocoa/20 text-2xl" aria-label="Close your box">
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4" data-lenis-prevent>
          {box.lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <BoxGlyph className="h-16 w-16 text-crimson/60" />
              <p className="font-display mt-4 text-3xl">An empty box.</p>
              <p className="mt-2 max-w-xs text-[15px] text-cocoa/65">Drag bakes into the gift box on the homepage, or tap “Add to box” on any bake.</p>
              <Link href="/#build" onClick={() => box.setOpen(false)} className="btn btn-solid mt-6">
                Build a box
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-cream/10">
              {box.lines.map((l) => (
                <li key={l.slug} className="flex items-center gap-4 py-4">
                  <img src={sized(l.p.image, 200)} alt="" className="h-16 w-16 shrink-0 rounded-full border-2 border-cocoa/20 object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/bakes/${l.slug}`} onClick={() => box.setOpen(false)} className="block truncate text-[16px] font-semibold hover:text-crimson">
                      {l.p.name}
                    </Link>
                    <p className="text-[14px] text-cocoa/60">{l.p.price}</p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-cocoa/15 p-1">
                    <button type="button" onClick={() => box.setQty(l.slug, l.qty - 1)} className="flex h-9 w-9 items-center justify-center rounded-full text-lg hover:bg-cocoa/5" aria-label={`One less ${l.p.name}`}>
                      −
                    </button>
                    <span className="w-6 text-center tabular-nums">{l.qty}</span>
                    <button type="button" onClick={() => box.setQty(l.slug, l.qty + 1)} className="flex h-9 w-9 items-center justify-center rounded-full text-lg hover:bg-cocoa/5" aria-label={`One more ${l.p.name}`}>
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {box.lines.length > 0 && (
          <div className="border-t border-cocoa/10 px-6 pb-6 pt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] text-cocoa/70">Estimated, from</span>
              <span className="font-display text-4xl text-crimson">{rupees(box.total)}</span>
            </div>
            <p className="mt-1 text-[13px] text-cocoa/50">Starting prices. We confirm sizes, flavours and the final price on WhatsApp.</p>
            <a href={box.orderUrl} target="_blank" rel="noreferrer" className="btn btn-solid mt-5 w-full !bg-[#1f9d55] hover:!bg-[#178046]">
              <WhatsAppIcon className="h-5 w-5" />
              Send my box on WhatsApp
            </a>
            <button type="button" onClick={box.clear} className="mt-3 w-full text-center text-[14px] text-cocoa/50 underline-offset-4 hover:underline">
              Empty the box
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

