import { products } from "@/data/products";
import { sized, srcSet } from "@/lib/site";

const a = products.find((p) => p.slug === "pesto-pinwheels")!;
const b = products.find((p) => p.slug === "babka")!;

const facts = [
  { v: "2020", l: "first bakes, August" },
  { v: "13", l: "people in the kitchen" },
  { v: "2023", l: "into our Andheri cloud bakery" },
];

export default function Story() {
  return (
    <section id="story" className="bg-cream py-20 md:py-28">
      <div className="wrap grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-6 lg:col-span-5">
          <p className="eyebrow">Our kitchen</p>
          <h2 className="font-display mt-3 text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.98] text-cocoa">
            A women-led kitchen of thirteen, started with cookies for friends.
          </h2>
          <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-cocoa-soft">
            <p>
              Our founder Manasvvi came home to Mumbai from business school in Nottingham and started baking for the people she
              loved: cookies, cakes, endless trials. In August 2020 that became Citta Comida, healthier bakes for everyone else.
            </p>
            <p>
              Since moving into our cloud bakery in 2023, we&apos;ve built a menu that meets different nutrition needs without
              forgetting a real budget. We ask for feedback constantly, and we act on it.
            </p>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6">
            {facts.map((f) => (
              <div key={f.l}>
                <dt className="sr-only">{f.l}</dt>
                <dd className="font-display text-5xl leading-none text-crimson">{f.v}</dd>
                <dd className="mt-2 text-[14px] leading-snug text-cocoa-soft">{f.l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-4 md:col-span-6 md:col-start-7 lg:col-span-7 lg:col-start-6 lg:gap-6">
          <div className="photo col-span-2 aspect-[3/2]">
            <img
              src={sized(a.imageAlt ?? a.image, 1200)}
              srcSet={srcSet(a.imageAlt ?? a.image, [600, 900, 1300])}
              sizes="(min-width: 768px) 55vw, 100vw"
              alt={`${a.name}, fresh from the oven`}
              loading="lazy"
              className="zoom"
            />
          </div>
          <div className="photo aspect-square">
            <img src={sized(b.image, 700)} srcSet={srcSet(b.image, [400, 700])} sizes="(min-width: 768px) 27vw, 50vw" alt={b.name} loading="lazy" className="zoom" />
          </div>
          <div className="photo aspect-square">
            <img
              src={sized(b.imageAlt ?? b.image, 700)}
              srcSet={srcSet(b.imageAlt ?? b.image, [400, 700])}
              sizes="(min-width: 768px) 27vw, 50vw"
              alt={`${b.name}, sliced to show the chocolate swirl`}
              loading="lazy"
              className="zoom"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
