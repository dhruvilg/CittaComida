import Link from "next/link";
import { roles } from "@/data/roles";
import { ArrowIcon } from "./icons";

export default function CareersBand() {
  return (
    <section id="careers" className="bg-paper py-16 md:py-20">
      <div className="wrap grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-10">
        <div className="md:col-span-5">
          <p className="eyebrow">Careers</p>
          <h2 className="font-display mt-3 text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1] text-cocoa">Bake with us in Andheri.</h2>
          <p className="mt-4 max-w-md text-[17px] leading-relaxed text-cocoa-soft">
            We&apos;re hiring. Pick a role, fill in four details and your application lands on our WhatsApp.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-7">
          {roles.map((r) => (
            <li key={r.id}>
              <Link
                href={`/careers?role=${r.id}`}
                className="group flex min-h-[84px] items-center justify-between gap-4 border border-line bg-cream px-5 py-4 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-cocoa/40"
              >
                <span>
                  <span className="block text-[17px] font-semibold text-cocoa">{r.title}</span>
                  <span className="mt-0.5 block text-[14px] text-cocoa-soft">{r.type}</span>
                </span>
                <ArrowIcon className="h-5 w-5 shrink-0 text-crimson transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
