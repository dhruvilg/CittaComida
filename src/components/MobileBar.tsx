"use client";

import { useEffect, useState } from "react";
import { WA_URL } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

/** Phone-only order bar, shown once the hero has scrolled away. */
export default function MobileBar({ orderHref = WA_URL, menuHref = "#menu", label = "Order on WhatsApp" }: { orderHref?: string; menuHref?: string; label?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    // on the homepage, wait until the menu arrives (the hero has its own buttons)
    const onScroll = () => {
      const menu = document.getElementById("menu");
      setShow(menu ? menu.getBoundingClientRect().top < window.innerHeight * 0.6 : window.scrollY > window.innerHeight * 0.7);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 px-4 pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex gap-2">
        <a href={menuHref} tabIndex={show ? 0 : -1} className="btn btn-quiet flex-1">
          Menu
        </a>
        <a href={orderHref} target="_blank" rel="noreferrer" tabIndex={show ? 0 : -1} className="btn btn-solid flex-[1.7]">
          <WhatsAppIcon className="h-[18px] w-[18px]" />
          {label}
        </a>
      </div>
    </div>
  );
}
