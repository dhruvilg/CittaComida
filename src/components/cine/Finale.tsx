"use client";

import { useRef } from "react";
import Link from "next/link";
import { useBox, rupees } from "@/lib/box";
import { WA_DISPLAY, WA_URL } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { WhatsAppIcon } from "../icons";

const steps = [
  { n: "1", t: "Fill your box", d: "Here, or tell us what you'd like in a message." },
  { n: "2", t: "Send it on WhatsApp", d: "With your address and date. We confirm within the hour." },
  { n: "3", t: "Pay by UPI or bank transfer", d: "No cash on delivery." },
  { n: "4", t: "Delivered or picked up", d: "Across Mumbai, Thane and Navi Mumbai, or from us in Andheri." },
];

/** The last scene: the box, the price so far, and the one tap that sends it. */
export default function Finale() {
  const box = useBox();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ d: MQ.desktop, m: MQ.mobile }, () => {
        gsap.from(".fin-word", {
          yPercent: 110,
          stagger: 0.08,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const words = box.count ? ["Your", "box", "is", "waiting."] : ["Hungry", "yet?"];

  return (
    <section ref={root} id="order" aria-labelledby="fin-title" className="relative overflow-hidden bg-crimson py-24 text-cream md:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_20%,rgba(201,162,78,0.25),transparent_70%)]" />
      <div className="wrap relative grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="fin-title" className="font-display text-[clamp(3.6rem,10vw,9.5rem)] leading-[0.88]">
            {words.map((w, i) => (
              <span key={w + i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.06em] align-top">
                <span className={`fin-word inline-block ${i === words.length - 1 ? "font-display-italic text-gold" : ""}`}>{w}</span>
              </span>
            ))}
          </h2>
          <p className="mt-6 max-w-lg text-[18px] leading-relaxed text-cream/85">
            {box.count
              ? `${box.count} ${box.count === 1 ? "bake" : "bakes"} in your box, from ${rupees(box.total)}. One tap sends it to our kitchen.`
              : "Fill a box above, or just message us. Orders, allergen questions, celebration cakes and corporate gifting all start in the same chat."}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            {box.count ? (
              <a href={box.orderUrl} target="_blank" rel="noreferrer" className="btn btn-light">
                <WhatsAppIcon className="h-5 w-5" />
                Send my box on WhatsApp
              </a>
            ) : (
              <a href="#build" className="btn btn-light">
                Build a box
              </a>
            )}
            <a href={WA_URL} target="_blank" rel="noreferrer" className="btn border border-cream/40 text-cream hover:border-cream">
              <WhatsAppIcon className="h-5 w-5" />
              {WA_DISPLAY}
            </a>
          </div>
          <p className="mt-8 text-[15px] text-cream/70">
            Want to bake with us?{" "}
            <Link href="/careers" className="font-semibold text-cream underline underline-offset-4">
              We&apos;re hiring
            </Link>
            .
          </p>
        </div>
        <ol className="lg:col-span-5">
          {steps.map((s) => (
            <li key={s.n} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-cream/20 py-5 last:border-b">
              <span className="font-display text-4xl leading-none text-gold">{s.n}</span>
              <div>
                <h3 className="text-[19px] font-semibold">{s.t}</h3>
                <p className="mt-1 text-[16px] leading-relaxed text-cream/75">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
