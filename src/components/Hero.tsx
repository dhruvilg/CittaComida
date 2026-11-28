import { products } from "@/data/products";
import { WA_URL, sized, srcSet } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

const hero = products.find((p) => p.slug === "black-dark-forest")!;

const facts = ["Eggless, every bake", "No refined sugar", "No maida", "Since 2020"];

export default function Hero() {
  return (
    <section id="top" className="relative bg-cream pt-[68px]">
      <div className="wrap grid min-h-[calc(100svh-68px)] grid-cols-1 gap-8 pb-10 pt-6 md:grid-cols-12 md:items-center md:gap-10 md:pb-12">
        <div className="order-2 md:order-1 md:col-span-6 lg:col-span-5" data-enter>
          <p className="eyebrow">Cloud bakery · Andheri, Mumbai</p>
          <h1 className="font-display mt-4 text-[clamp(3rem,6.4vw,6rem)] leading-[0.95] text-cocoa">
            Healthier eggless bakes, made in Andheri.
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-cocoa-soft md:text-lg">
            Cakes, cheesecakes, breads and cookies made with whole wheat, jaggery and real couverture chocolate.
            Delivered across Mumbai, Thane and Navi Mumbai.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={WA_URL} target="_blank" rel="noreferrer" className="btn btn-solid">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Order on WhatsApp
            </a>
            <a href="#menu" className="btn btn-quiet">
              See the menu
            </a>
          </div>
          <ul className="mt-9 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 text-[14px] font-medium text-cocoa">
            {facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-crimson" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <a
          href="#menu"
          aria-label={`See the menu, starting with the ${hero.name}`}
          className="photo group order-1 block aspect-[4/3] w-full md:order-2 md:col-span-6 md:aspect-auto md:h-[min(78svh,760px)] lg:col-span-7"
          data-enter-photo
        >
          <img
            src={sized(hero.image, 1400)}
            srcSet={srcSet(hero.image, [600, 900, 1400, 1800])}
            sizes="(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw"
            alt={`${hero.name}: chocolate sponge layered with sour-cherry compote and vanilla chantilly`}
            fetchPriority="high"
            className="zoom"
          />
        </a>
      </div>
    </section>
  );
}
