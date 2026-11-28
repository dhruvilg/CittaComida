"use client";

import { useEffect, useState } from "react";
import { useLenis } from "lenis/react";
import Hibiscus from "./Hibiscus";
import SecretTap from "./SecretTap";
import { WA_URL } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

const sections = [
  { href: "#menu", label: "Menu" },
  { href: "#ingredients", label: "What's inside" },
  { href: "#story", label: "Our kitchen" },
  { href: "#order", label: "How to order" },
];

export default function Nav({ home = true }: { home?: boolean }) {
  const lenis = useLenis();
  const links = [...sections.map((l) => ({ ...l, href: home ? l.href : `/${l.href}` })), { href: "/careers", label: "Careers" }];
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) lenis?.stop();
    else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 bg-cream transition-shadow duration-300 ${
        scrolled && !open ? "shadow-[0_1px_0_0_var(--line)]" : ""
      }`}
    >
      <nav className="wrap flex h-[68px] items-center justify-between gap-6" aria-label="Main">
        <a href={home ? "#top" : "/"} onClick={() => setOpen(false)} className="flex items-center gap-2.5 text-crimson">
          <SecretTap>
            <Hibiscus className="h-9 w-9" draw={false} strokeWidth={5} />
          </SecretTap>
          <span className="text-[15px] font-semibold uppercase tracking-[0.2em]">Citta Comida</span>
        </a>

        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="link-draw py-1 text-[15px] font-medium text-cocoa">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-solid hidden !min-h-[42px] !px-5 !text-[14px] sm:inline-flex">
            <WhatsAppIcon className="h-4 w-4" />
            Order on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center lg:hidden"
          >
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 top-0 h-[1.5px] w-6 bg-cocoa transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-[1.5px] w-6 bg-cocoa transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto bg-cream lg:hidden"
      >
        <ul className="wrap flex flex-col border-t border-line pt-4">
          {links.map((l) => (
            <li key={l.href} className="border-b border-line">
              <a href={l.href} onClick={() => setOpen(false)} className="font-display flex min-h-16 items-center text-4xl text-cocoa">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="wrap mt-8 pb-10">
          <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-solid w-full">
            <WhatsAppIcon className="h-4 w-4" />
            Order on WhatsApp
          </a>
        </div>
      </div>
    </header>
  );
}
