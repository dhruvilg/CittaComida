"use client";

import { useMemo, useRef, useState } from "react";
import { products, type Product } from "@/data/products";
import { orderLink, sized, srcSet } from "@/lib/site";
import { ArrowIcon, WhatsAppIcon } from "./icons";

const FAVOURITES = [
  "korean-garlic-bun",
  "black-dark-forest",
  "chocolate-cheesecake",
  "lemon-raspberry-cheesecake",
  "see-salt-cookies",
  "baked-vada-pav",
  "tiramisu",
  "hazelnut-spread-jar",
];

const filters = [
  { id: "fav", label: "Favourites" },
  { id: "Cakes & Bakes", label: "Cakes & cheesecakes" },
  { id: "Breads & Breakfast", label: "Breads & savoury" },
  { id: "Cookies", label: "Cookies" },
  { id: "Pantry", label: "Pantry" },
] as const;

type FilterId = (typeof filters)[number]["id"];

export default function Menu() {
  const [filter, setFilter] = useState<FilterId>("fav");
  const [open, setOpen] = useState<Product | null>(null);
  const [option, setOption] = useState<string>("");
  const dialog = useRef<HTMLDialogElement>(null);

  const list = useMemo(
    () =>
      filter === "fav"
        ? FAVOURITES.map((s) => products.find((p) => p.slug === s)!).filter(Boolean)
        : products.filter((p) => p.category === filter),
    [filter],
  );

  const count = (id: FilterId) => (id === "fav" ? FAVOURITES.length : products.filter((p) => p.category === id).length);

  const show = (p: Product) => {
    setOpen(p);
    setOption(p.options?.[0] ?? "");
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  return (
    <section id="menu" className="bg-cream py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">The menu</p>
            <h2 className="font-display mt-3 max-w-2xl text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.98] text-cocoa">
              {products.length} bakes, every one of them eggless.
            </h2>
          </div>
          <p className="max-w-sm text-[16px] leading-relaxed text-cocoa-soft">
            Tap a bake for sizes, ingredients and allergens. Most cakes come in mini, 500&nbsp;g and 1&nbsp;kg.
          </p>
        </div>

        <div role="group" aria-label="Menu categories" className="no-scrollbar -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={`flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition-colors ${
                  active ? "border-cocoa bg-cocoa text-cream" : "border-line text-cocoa hover:border-cocoa/40"
                }`}
              >
                {f.label}
                <span className={`text-[13px] ${active ? "text-cream/60" : "text-cocoa/45"}`}>{count(f.id)}</span>
              </button>
            );
          })}
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:grid-cols-4">
          {list.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => show(p)}
                className="group block w-full text-left transition-transform duration-300 hover:-translate-y-0.5"
                aria-haspopup="dialog"
              >
                <span className="photo relative block aspect-square">
                  <img
                    src={sized(p.image, 700)}
                    srcSet={srcSet(p.image, [400, 700, 1000])}
                    sizes="(min-width: 1024px) 24vw, (min-width: 768px) 31vw, 47vw"
                    alt={p.name}
                    loading="lazy"
                    className="zoom absolute inset-0"
                  />
                  {p.imageAlt && (
                    <img
                      src={sized(p.imageAlt, 700)}
                      alt=""
                      loading="lazy"
                      aria-hidden="true"
                      className="absolute inset-0 opacity-0 group-hover:opacity-100"
                    />
                  )}
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="text-[16px] font-semibold leading-snug text-cocoa md:text-[17px]">{p.name}</span>
                  <span className="shrink-0 text-[15px] text-cocoa-soft">{p.price.replace("from ", "")}</span>
                </span>
                <span className="mt-1 block text-[14px] text-cocoa/60">{p.tags.slice(0, 2).join(" · ")}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog ref={dialog} className="sheet" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && close()} aria-label={open?.name}>
        {open && (
          <div className="relative grid grid-cols-1 md:grid-cols-2">
            <button
              type="button"
              onClick={close}
              className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-cream text-2xl leading-none text-cocoa shadow-[0_1px_0_0_var(--line)] transition-transform hover:scale-105"
              aria-label="Close"
            >
              ×
            </button>
            <div className="photo aspect-[4/3] md:aspect-auto md:min-h-[560px]">
              <img src={sized(open.image, 1200)} srcSet={srcSet(open.image, [600, 900, 1200])} sizes="(min-width: 768px) 520px, 100vw" alt={open.name} />
            </div>
            <div className="flex flex-col p-6 md:p-10">
              <p className="eyebrow">{open.category}</p>
              <h3 className="font-display mt-3 text-5xl leading-none text-cocoa">{open.name}</h3>
              <p className="mt-3 text-[17px] font-semibold text-crimson">{open.price}</p>
              <p className="mt-5 text-[16px] leading-relaxed text-cocoa-soft">{open.description}</p>

              {open.options && open.options.length > 0 && (
                <fieldset className="mt-6">
                  <legend className="text-[14px] font-semibold text-cocoa">Choose</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {open.options.map((o) => (
                      <label
                        key={o}
                        className={`flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[15px] transition-colors ${
                          option === o ? "border-cocoa bg-cocoa text-cream" : "border-line text-cocoa hover:border-cocoa/40"
                        }`}
                      >
                        <input type="radio" name="option" value={o} checked={option === o} onChange={() => setOption(o)} className="sr-only" />
                        {o}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <dl className="mt-6 space-y-3 border-t border-line pt-5 text-[15px]">
                {open.ingredients && (
                  <div>
                    <dt className="font-semibold text-cocoa">Ingredients</dt>
                    <dd className="mt-0.5 text-cocoa-soft">{open.ingredients}</dd>
                  </div>
                )}
                {open.allergens && (
                  <div>
                    <dt className="font-semibold text-cocoa">Allergens</dt>
                    <dd className="mt-0.5 text-cocoa-soft">{open.allergens}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-auto pt-8">
                <a href={orderLink(open, option)} target="_blank" rel="noreferrer" className="btn btn-solid w-full">
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                  Order this on WhatsApp
                  <ArrowIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
