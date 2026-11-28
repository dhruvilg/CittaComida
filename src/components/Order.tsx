import { WA_DISPLAY, WA_URL } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

const steps = [
  { n: "1", t: "Pick your bakes", d: "Note the bakes, sizes and flavours you'd like from the menu." },
  { n: "2", t: "Send one WhatsApp message", d: "Your list, delivery address and date. We confirm within the hour." },
  { n: "3", t: "Pay by UPI or bank transfer", d: "No cash on delivery: it keeps things simple and safe for our team." },
  { n: "4", t: "Delivered, or pick it up", d: "Sent with a delivery partner such as Swiggy Genie or Uber, or collect it from us in Andheri." },
];

export default function Order() {
  return (
    <section id="order" className="bg-cocoa py-20 text-cream md:py-28">
      <div className="wrap grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-6">
          <p className="eyebrow !text-gold">How to order</p>
          <h2 className="font-display mt-3 text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.98]">
            Order with one WhatsApp message.
          </h2>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-cream/75">
            Everyday orders, allergen questions, custom celebration cakes and corporate or bulk gifting all start in the same
            chat.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-light">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Message {WA_DISPLAY}
            </a>
          </div>
          <p className="font-display mt-14 text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.05] text-cream">
            Mumbai <span className="text-gold">·</span> Thane <span className="text-gold">·</span> Navi Mumbai
          </p>
          <p className="mt-2 text-[15px] text-cream/60">Delivery areas. Pick-up from Andheri.</p>
        </div>

        <ol className="md:col-span-6 md:col-start-7">
          {steps.map((s) => (
            <li key={s.n} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-cream/15 py-6 last:border-b">
              <span className="font-display text-4xl leading-none text-gold">{s.n}</span>
              <div>
                <h3 className="text-[19px] font-semibold">{s.t}</h3>
                <p className="mt-1.5 text-[16px] leading-relaxed text-cream/70">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
