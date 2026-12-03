"use client";

import { useRef } from "react";
import { WA_DISPLAY, WA_URL } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { WhatsAppIcon } from "./icons";
import Hibiscus from "./Hibiscus";
import AmbientVideo from "./motion/AmbientVideo";

const steps = [
  { n: "1", t: "Pick your bakes", d: "Note the bakes, sizes and flavours you'd like from the menu." },
  { n: "2", t: "Send one WhatsApp message", d: "Your list, delivery address and date. We confirm within the hour." },
  { n: "3", t: "Pay by UPI or bank transfer", d: "No cash on delivery: it keeps things simple and safe for our team." },
  { n: "4", t: "Delivered, or pick it up", d: "Sent with a delivery partner such as Swiggy Genie or Uber, or collect it from us in Andheri." },
];

const ask = "Hi! One Dark Forest Cake (500 g) and a Cookie Box for Saturday, please. Delivery to Bandra West 🎂";
const replies = ["Lovely choice! Confirmed for Saturday ✓ Sending our UPI details now.", "Paid, thank you! Your delivery partner is booked for Saturday afternoon 🚚"];

/** A phone where an order types itself out and gets confirmed; the steps light up in time. */
export default function Order() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, () => {
        const typed = q(".chat-typed")[0];
        const steps = q(".order-step");
        gsap.set(steps, { opacity: 0.35 });
        gsap.set(q(".chat-bubble"), { autoAlpha: 0, y: 14, scale: 0.96, transformOrigin: "100% 100%" });
        gsap.set(q(".chat-reply"), { transformOrigin: "0% 100%" });
        gsap.set(q(".chat-ticks"), { autoAlpha: 0 });
        typed.textContent = "";
        const obj = { n: 0 };
        const tl = gsap.timeline({ scrollTrigger: { trigger: q(".phone")[0], start: "top 70%", once: true } });
        tl.to(steps[0], { opacity: 1, duration: 0.3 })
          .to(q(".chat-input")[0], { autoAlpha: 1, duration: 0.2 }, "<")
          .to(obj, {
            n: ask.length,
            duration: 2.4,
            ease: "none",
            onUpdate: () => {
              typed.textContent = ask.slice(0, Math.round(obj.n));
            },
          })
          .to(steps[1], { opacity: 1, duration: 0.3 })
          .call(() => (typed.textContent = ""))
          .to(q(".chat-ask"), { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, "<")
          .to(q(".chat-ticks"), { autoAlpha: 1, duration: 0.2 }, "+=0.3")
          .to(q(".chat-typing"), { autoAlpha: 1, y: 0, scale: 1, duration: 0.3 }, "+=0.3")
          .to(q(".chat-typing"), { autoAlpha: 0, duration: 0.2 }, "+=1")
          .set(q(".chat-typing"), { display: "none" })
          .to(q(".chat-reply")[0], { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" })
          .to(steps[2], { opacity: 1, duration: 0.3 }, "<")
          .to(q(".chat-reply")[1], { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, "+=1.1")
          .to(steps[3], { opacity: 1, duration: 0.3 }, "<");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="order" ref={root} className="relative isolate overflow-hidden bg-cocoa py-20 text-cream md:py-28">
      {/* warm light drifting behind the steps: mood only, AI-generated (Wan 2.2), no products shown */}
      <AmbientVideo base="/video/order-mood" opacity={0.32} className="-z-10" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-cocoa via-cocoa/80 to-cocoa/40" />
      <div className="wrap relative grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-6">
          <p className="eyebrow !text-gold">How to order</p>
          <h2 className="font-display mt-3 text-[clamp(2.6rem,4.6vw,4.4rem)] leading-[0.98]">Order with one WhatsApp message.</h2>
          <ol className="mt-9">
            {steps.map((s) => (
              <li key={s.n} className="order-step grid grid-cols-[3rem_1fr] gap-4 border-t border-cream/15 py-5 last:border-b">
                <span className="font-display text-4xl leading-none text-gold">{s.n}</span>
                <div>
                  <h3 className="text-[19px] font-semibold">{s.t}</h3>
                  <p className="mt-1 text-[16px] leading-relaxed text-cream/70">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-light">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Message {WA_DISPLAY}
            </a>
            <p className="text-[15px] text-cream/60">Delivering across Mumbai, Thane &amp; Navi Mumbai</p>
          </div>
        </div>

        {/* the phone */}
        <div className="flex justify-center lg:col-span-5 lg:col-start-8">
          <div aria-hidden="true" className="phone relative w-[min(340px,86vw)] rounded-[44px] border border-cream/15 bg-[#1a100c] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
            <div className="overflow-hidden rounded-[34px] bg-[#efe7dd]">
              <div className="flex items-center gap-3 bg-[#1f2c34] px-4 pb-3 pt-5 text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-crimson text-gold">
                  <Hibiscus className="h-6 w-6" draw={false} strokeWidth={5} />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold">Citta Comida</span>
                  <span className="block text-[12px] text-white/60">Business account</span>
                </span>
              </div>
              <div className="flex h-[430px] flex-col justify-end gap-2 px-3 py-4 text-[14px] leading-snug text-[#111b21]">
                <div className="chat-bubble chat-ask ml-auto max-w-[82%] rounded-[14px] rounded-br-[4px] bg-[#d9fdd3] px-3 py-2 shadow-sm">
                  {ask}
                  <span className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-[#667781]">
                    10:24 <span className="chat-ticks text-[#53bdeb]">✓✓</span>
                  </span>
                </div>
                <div className="chat-bubble chat-typing motion-reduce:hidden mr-auto rounded-[14px] rounded-bl-[4px] bg-white px-3 py-2.5 shadow-sm">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#667781]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#667781] [animation-delay:0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#667781] [animation-delay:0.3s]" />
                  </span>
                </div>
                {replies.map((r, i) => (
                  <div key={i} className="chat-bubble chat-reply mr-auto max-w-[82%] rounded-[14px] rounded-bl-[4px] bg-white px-3 py-2 shadow-sm">
                    {r}
                    <span className="mt-0.5 block text-right text-[11px] text-[#667781]">{i === 0 ? "10:31" : "10:52"}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 bg-[#efe7dd] px-3 pb-5">
                <div className="chat-input min-h-11 flex-1 rounded-full bg-white px-4 py-2.5 text-[14px] text-[#111b21]">
                  <span className="chat-typed" />
                  <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-[#111b21]" />
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#00a884] text-white">➤</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
