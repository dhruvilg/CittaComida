import { products } from "@/data/products";
import { sized, srcSet } from "@/lib/site";

const pic = products.find((p) => p.slug === "banana-walnut-tea-cake")!;

const rules = [
  {
    out: "Refined sugar",
    in: "Unrefined raw sugar, jaggery and fruit do the sweetening.",
  },
  {
    out: "Maida",
    in: "Whole wheat and our own gluten-free blends, chosen for flavour and fibre.",
  },
  {
    out: "Eggs",
    in: "Every bake is eggless, with vegan, gluten-free and keto options across the menu.",
  },
  {
    out: "Compound chocolate",
    in: "Real couverture with cocoa butter in every ganache, cookie and spread.",
  },
];

export default function Ingredients() {
  return (
    <section id="ingredients" className="bg-paper py-20 md:py-28">
      <div className="wrap grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-10 lg:items-center">
        <div className="photo aspect-[4/3] md:col-span-5 md:aspect-auto md:h-full md:min-h-[620px]">
          <img
            src={sized(pic.image, 1000)}
            srcSet={srcSet(pic.image, [500, 800, 1100])}
            sizes="(min-width: 768px) 40vw, 100vw"
            alt={`${pic.name}, sliced`}
            loading="lazy"
            className="zoom"
          />
        </div>

        <div className="md:col-span-7 md:pl-4 lg:pl-10">
          <p className="eyebrow">What&apos;s inside</p>
          <h2 className="font-display mt-3 text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.98] text-cocoa">
            What we leave out, and what goes in instead.
          </h2>
          <ul className="mt-10 border-t border-line">
            {rules.map((r) => (
              <li key={r.out} className="grid grid-cols-1 gap-1 border-b border-line py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                <p className="font-display text-[28px] leading-tight text-crimson">
                  <span className="sr-only">No </span>
                  <s className="decoration-[1.5px]">{r.out}</s>
                </p>
                <p className="text-[16px] leading-relaxed text-cocoa-soft sm:pt-1.5">{r.in}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
