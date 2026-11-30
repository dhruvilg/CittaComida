"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { products, type Category } from "@/data/products";
import { sized, srcSet } from "@/lib/site";
import AddToBox from "../box/AddToBox";

const chapters: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "Cakes & Bakes", label: "Cakes & cheesecakes" },
  { id: "Breads & Breakfast", label: "Breads & savoury" },
  { id: "Cookies", label: "Cookies" },
  { id: "Pantry", label: "Pantry" },
];

/** The whole menu, ready to shop: every bake with its price and a one-tap "Add to box". */
export default function FullMenu() {
  const [cat, setCat] = useState<Category | "all">("all");
  const list = cat === "all" ? products : products.filter((p) => p.category === cat);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});

  return (
    <section id="menu" aria-labelledby="menu-title" className="bg-paper py-20 text-cocoa md:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[14px] font-semibold uppercase tracking-[0.24em] text-crimson">The full menu</p>
            <h2 id="menu-title" className="font-display mt-3 text-[clamp(2.8rem,5.6vw,5.4rem)] leading-[0.92]">
              Every bake. <span className="font-display-italic text-crimson">Every one eggless.</span>
            </h2>
          </div>
          <div role="group" aria-label="Filter the menu" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
            {chapters.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cat === c.id}
                onClick={() => setCat(c.id)}
                className={`flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[15px] font-medium transition-colors ${
                  cat === c.id ? "border-crimson bg-crimson text-cream" : "border-cocoa/20 text-cocoa hover:border-cocoa/50"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {list.map((p) => (
            <li key={p.slug} className="group flex flex-col">
              <Link href={`/bakes/${p.slug}`} className="block" data-cursor="View">
                <div
                  ref={(n) => {
                    refs.current[p.slug] = n;
                  }}
                  className="photo relative aspect-[4/5] overflow-hidden rounded-[8px]"
                >
                  <img src={sized(p.image, 700)} srcSet={srcSet(p.image, [400, 700, 1000])} sizes="(min-width: 1024px) 24vw, 46vw" alt={p.name} loading="lazy" className="zoom absolute inset-0" />
                  {p.imageAlt && (
                    <img src={sized(p.imageAlt, 700)} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  )}
                  {p.tags.includes("Bestseller") && (
                    <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[12px] font-bold uppercase tracking-wide text-cocoa">Bestseller</span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-[clamp(1.4rem,2vw,1.8rem)] leading-tight">{p.name}</h3>
                </div>
                <p className="mt-0.5 text-[14px] text-cocoa/55">{p.tags.slice(0, 2).join(" · ")}</p>
              </Link>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[16px] font-semibold text-crimson">{p.price}</span>
                <AddToBox slug={p.slug} label="Add" tone="quiet" className="!min-h-10 !px-4 !text-[14px] hover:border-crimson hover:text-crimson" from={() => refs.current[p.slug]} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
