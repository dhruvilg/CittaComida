"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";
import { waText } from "./site";

export type BoxLine = { slug: string; qty: number };

type BoxState = {
  lines: (BoxLine & { p: Product })[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  orderUrl: string;
  bump: number;
};

const KEY = "cc-box-v1";
const Ctx = createContext<BoxState | null>(null);

/** The starting price shown on the menu, as a number: "from ₹389" -> 389. */
export const priceOf = (p: Product) => Number(p.price.replace(/[^\d]/g, "")) || 0;
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function BoxProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<BoxLine[]>([]);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // a per-browser convenience: the box survives a reload
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || "[]") as BoxLine[];
        if (Array.isArray(saved)) setRaw(saved.filter((l) => products.some((p) => p.slug === l.slug) && l.qty > 0));
      } catch {}
      setLoaded(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(raw));
    } catch {}
  }, [raw, loaded]);

  const add = useCallback((slug: string, qty = 1) => {
    setRaw((r) => {
      const hit = r.find((l) => l.slug === slug);
      return hit ? r.map((l) => (l.slug === slug ? { ...l, qty: Math.min(20, l.qty + qty) } : l)) : [...r, { slug, qty }];
    });
    setBump((b) => b + 1);
  }, []);
  const setQty = useCallback((slug: string, qty: number) => {
    setRaw((r) => (qty <= 0 ? r.filter((l) => l.slug !== slug) : r.map((l) => (l.slug === slug ? { ...l, qty: Math.min(20, qty) } : l))));
  }, []);
  const clear = useCallback(() => setRaw([]), []);

  const value = useMemo<BoxState>(() => {
    const lines = raw.map((l) => ({ ...l, p: products.find((p) => p.slug === l.slug)! })).filter((l) => l.p);
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const total = lines.reduce((n, l) => n + l.qty * priceOf(l.p), 0);
    const msg = [
      "Hi Citta Comida! I'd like to order this box:",
      ...lines.map((l) => `• ${l.qty} × ${l.p.name}`),
      "",
      `Estimated from ${rupees(total)} (please confirm sizes and the final price).`,
      "Delivery date and address to follow.",
    ].join("\n");
    return { lines, count, total, open, setOpen, add, setQty, clear, orderUrl: waText(msg), bump };
  }, [raw, open, add, setQty, clear, bump]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBox() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBox outside BoxProvider");
  return v;
}

/** A photo token flies from where it was tapped into the box button. */
export function flyToBox(from: Element | null, src: string) {
  if (typeof window === "undefined" || !from) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = document.getElementById("box-button");
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(96, Math.max(48, Math.min(a.width, a.height)));
  const el = document.createElement("img");
  el.src = src;
  el.alt = "";
  Object.assign(el.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - size / 2}px`,
    top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "999px",
    objectFit: "cover",
    border: "3px solid #fbf6ee",
    zIndex: "90",
    pointerEvents: "none",
    boxShadow: "0 12px 30px -8px rgba(0,0,0,.5)",
  } as CSSStyleDeclaration);
  document.body.appendChild(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  el.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(.8)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: 0.6 },
    ],
    { duration: 780, easing: "cubic-bezier(.5,0,.3,1)" },
  ).onfinish = () => el.remove();
}
