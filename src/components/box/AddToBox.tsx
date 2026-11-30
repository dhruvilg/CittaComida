"use client";

import { useRef, useState } from "react";
import { useBox, flyToBox } from "@/lib/box";
import { products } from "@/data/products";
import { sized } from "@/lib/site";

/** "Add to box": the bake's photo flies into the box button, and the button says so. */
export default function AddToBox({ slug, className = "", label = "Add to box", from }: { slug: string; className?: string; label?: string; from?: () => Element | null }) {
  const box = useBox();
  const ref = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);
  const p = products.find((x) => x.slug === slug)!;

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        flyToBox(from?.() ?? ref.current, sized(p.image, 200));
        box.add(slug);
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className={`btn ${className}`}
      aria-label={`${label}: ${p.name}`}
    >
      <span aria-hidden="true" className="text-lg leading-none">{done ? "✓" : "+"}</span>
      {done ? "In your box" : label}
    </button>
  );
}
