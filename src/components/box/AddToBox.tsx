"use client";

import { useRef } from "react";
import { useBox, flyToBox } from "@/lib/box";
import { products } from "@/data/products";
import { sized } from "@/lib/site";

/**
 * "Add to box". Once the bake is in the box it becomes a stepper (− count +), so it can be
 * taken out again right where it was added. The photo flies into the box button on every add.
 */
export default function AddToBox({
  slug,
  className = "",
  label = "Add to box",
  from,
  tone = "solid",
}: {
  slug: string;
  className?: string;
  label?: string;
  from?: () => Element | null;
  tone?: "solid" | "quiet" | "light";
}) {
  const box = useBox();
  const ref = useRef<HTMLDivElement>(null);
  const p = products.find((x) => x.slug === slug)!;
  const qty = box.lines.find((l) => l.slug === slug)?.qty ?? 0;

  const add = () => {
    flyToBox(from?.() ?? ref.current, sized(p.image, 200));
    box.add(slug);
  };

  const skin =
    tone === "solid"
      ? "bg-crimson text-cream"
      : tone === "light"
        ? "bg-cream text-crimson"
        : "border border-cocoa/25 text-cocoa";

  if (qty === 0) {
    return (
      <div ref={ref} className="inline-flex">
        <button type="button" onClick={add} className={`btn ${skin} ${className}`} aria-label={`${label}: ${p.name}`}>
          <span aria-hidden="true" className="text-lg leading-none">
            +
          </span>
          {label}
        </button>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${p.name} in your box`}
      className={`inline-flex min-h-12 items-center justify-between gap-1 rounded-full p-1 ${skin} ${className} !px-1`}
    >
      <button
        type="button"
        onClick={() => box.setQty(slug, qty - 1)}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl leading-none transition-colors hover:bg-black/10 active:scale-90"
        aria-label={qty === 1 ? `Remove ${p.name} from your box` : `One less ${p.name}`}
      >
        −
      </button>
      <span className="min-w-[3.5rem] text-center text-[14px] font-semibold tabular-nums" aria-live="polite">
        {qty} in box
      </span>
      <button
        type="button"
        onClick={add}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl leading-none transition-colors hover:bg-black/10 active:scale-90"
        aria-label={`One more ${p.name}`}
      >
        +
      </button>
    </div>
  );
}
