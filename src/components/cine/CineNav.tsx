"use client";

import { useEffect, useState } from "react";
import { useLenis } from "lenis/react";
import Hibiscus from "../Hibiscus";
import SecretTap from "../SecretTap";
import { WA_URL } from "@/lib/site";
import { WhatsAppIcon } from "../icons";

const links = [
  { href: "#play", label: "Play" },
  { href: "#signature", label: "Signature bakes" },
  { href: "#build", label: "Build a box" },
  { href: "#menu", label: "Menu" },
  { href: "#kitchen", label: "Our kitchen" },
];

/** Night-time nav: transparent over the opening, a dark glass bar once you scroll. */
export default function CineNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        scrolled || open ? "bg-cream shadow-[0_1px_0_0_var(--line)] lg:bg-cream/90 lg:backdrop-blur-md" : ""
      }`}
    >
      <nav className="wrap flex h-[68px] items-center justify-between gap-6" aria-label="Main">
        <a href="#top" onClick={() => setOpen(false)} className="flex items-center gap-2.5 text-crimson">
          <SecretTap>
            <Hibiscus className="h-9 w-9" draw={false} strokeWidth={5} />
          </SecretTap>
          <span className="text-[15px] font-semibold uppercase tracking-[0.2em] text-crimson">Citta Comida</span>
        </a>
        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="link-draw py-1 text-[15px] font-medium text-cocoa/80 hover:text-cocoa">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href={WA_URL} target="_blank" rel="noreferrer" className="btn hidden !min-h-[42px] border border-cocoa/25 !px-5 !text-[14px] text-cocoa hover:border-cocoa sm:inline-flex">
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp us
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="cine-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center lg:hidden"
          >
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 top-0 h-[1.5px] w-6 bg-cream transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-[1.5px] w-6 bg-cream transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>
      <div id="cine-menu" hidden={!open} className="fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto bg-cream lg:hidden">
        <ul className="wrap flex flex-col border-t border-cocoa/10 pt-4">
          {links.map((l) => (
            <li key={l.href} className="border-b border-cocoa/10">
              <a href={l.href} onClick={() => setOpen(false)} className="font-display flex min-h-16 items-center text-4xl text-cocoa">
                {l.label}
              </a>
            </li>
          ))}
          <li className="border-b border-cocoa/10">
            <a href="/careers" className="font-display flex min-h-16 items-center text-4xl text-cocoa">
              Careers
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
