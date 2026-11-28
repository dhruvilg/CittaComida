import type { Metadata } from "next";
import Link from "next/link";
import Careers from "@/components/Careers";
import Footer from "@/components/Footer";
import Hibiscus from "@/components/Hibiscus";

export const metadata: Metadata = {
  title: "Careers — Citta Comida, Andheri",
  description:
    "Join Citta Comida, a women-led healthier bakery in Andheri, Mumbai. Hiring bakers, pastry chefs, kitchen helpers and delivery/dispatch staff. Apply in 1 minute on WhatsApp.",
  openGraph: {
    title: "We're hiring — Citta Comida, Mumbai",
    description: "Bakers, pastry chefs, kitchen helpers, delivery & dispatch. Apply in 1 minute on WhatsApp.",
    type: "website",
  },
};

export default function CareersPage() {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-cream shadow-[0_1px_0_0_var(--line)]">
        <nav className="wrap flex h-[68px] items-center justify-between gap-4" aria-label="Main">
          <Link href="/" className="flex items-center gap-2.5 text-crimson">
            <Hibiscus className="h-9 w-9" draw={false} strokeWidth={5} />
            <span className="whitespace-nowrap text-[15px] font-semibold uppercase tracking-[0.2em]">Citta Comida</span>
          </Link>
          <Link href="/#menu" className="btn btn-quiet !min-h-[42px] !px-4 !text-[14px]">
            See the menu
          </Link>
        </nav>
      </header>
      <main>
        <Careers standalone />
      </main>
      <Footer />
    </>
  );
}
