import { useEffect, type RefObject } from "react";

/**
 * Before a section with stacked full-screen photos comes on screen, fetch and decode all of its
 * photos, so the first frame of each transition doesn't stall while a big image decodes.
 */
export function usePredecode(ref: RefObject<HTMLElement | null>, selector = "img") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.querySelectorAll<HTMLImageElement>(selector).forEach((im) => {
          im.loading = "eager";
          im.decode().catch(() => {});
        });
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, selector]);
}
