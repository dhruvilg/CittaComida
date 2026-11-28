import type { Product } from "@/data/products";
import { sized, srcSet } from "@/lib/site";
import TransitionLink from "./TransitionLink";

/** A bake: photo, name, price. Links to its page; the photo morphs into the page's hero. */
export default function BakeCard({
  p,
  index,
  total,
  className = "",
  imgClass = "aspect-[4/5]",
  sizes = "(min-width: 1024px) 30vw, 70vw",
}: {
  p: Product;
  index?: number;
  total?: number;
  className?: string;
  imgClass?: string;
  sizes?: string;
}) {
  return (
    <TransitionLink href={`/bakes/${p.slug}`} className={`bake-card group ${className.includes("flex") ? "" : "block"} ${className}`} data-cursor="View">
      <span className={`photo relative block ${imgClass}`}>
        <img
          data-morph
          src={sized(p.image, 700)}
          srcSet={srcSet(p.image, [400, 700, 1000])}
          sizes={sizes}
          alt={p.name}
          loading="lazy"
          className="bake-img zoom absolute inset-0"
        />
      </span>
      <span className="mt-4 flex items-baseline justify-between gap-3">
        <span className="bake-name font-display block text-[clamp(1.6rem,2.2vw,2.4rem)] leading-[1.02] text-cocoa">{p.name}</span>
        <span className="shrink-0 text-[15px] font-medium text-cocoa-soft">{p.price.replace("from ", "")}</span>
      </span>
      <span className="mt-1.5 flex items-center justify-between gap-3 text-[14px] text-cocoa/60">
        <span>{p.tags.slice(0, 2).join(" · ")}</span>
        {index !== undefined && total !== undefined && (
          <span className="tabular-nums">
            {String(index + 1).padStart(2, "0")}/{total}
          </span>
        )}
      </span>
    </TransitionLink>
  );
}
