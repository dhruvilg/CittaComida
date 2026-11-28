"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode, MouseEvent } from "react";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  /** element inside the link whose photo morphs into the next page's hero photo */
  morph?: string;
  "data-cursor"?: string;
  "aria-label"?: string;
};

/**
 * Link that morphs a photo into the next page using the View Transitions API.
 * Browsers without it (or with reduced motion) get a normal client navigation.
 */
export default function TransitionLink({ href, children, className, morph = "[data-morph]", ...rest }: Props) {
  const router = useRouter();

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => unknown };
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    // only one element may carry the name in the outgoing page
    document.querySelectorAll<HTMLElement>("[data-bake-hero]").forEach((el) => (el.style.viewTransitionName = "none"));
    const photo = e.currentTarget.querySelector<HTMLElement>(morph);
    if (photo) photo.style.viewTransitionName = "bake-photo";
    doc.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          router.push(href);
          // rendering is paused inside the update callback, so poll with timers, not rAF
          const started = performance.now();
          const wait = () => {
            const ready = document.querySelector(`[data-bake-hero="${href.split("/").pop()}"]`);
            if (ready || performance.now() - started > 1500) resolve();
            else setTimeout(wait, 16);
          };
          setTimeout(wait, 0);
        }),
    );
  };

  return (
    <Link href={href} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}
