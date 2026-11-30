import Hibiscus from "./Hibiscus";
import SecretTap from "./SecretTap";
import { INSTAGRAM_URL, WA_DISPLAY, WA_URL } from "@/lib/site";
import { InstagramIcon, WhatsAppIcon } from "./icons";

const links = [
  { href: "/#menu", label: "Menu" },
  { href: "/#build", label: "Build a box" },
  { href: "/#inside", label: "What's inside" },
  { href: "/#kitchen", label: "Our kitchen" },
  { href: "/#order", label: "How to order" },
  { href: "/careers", label: "Careers" },
];

export default function Footer() {
  return (
    <footer className="bg-crimson-deep pb-28 text-cream/75 md:pb-0">
      <div className="wrap border-t border-cream/10 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 text-cream">
              <SecretTap>
                <Hibiscus className="h-10 w-10 text-gold" draw={false} strokeWidth={5} />
              </SecretTap>
              <span className="text-[15px] font-semibold uppercase tracking-[0.2em]">Citta Comida</span>
            </div>
            <p className="font-display-italic mt-4 text-2xl text-cream/70">Food for your mind &amp; soul</p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed">
              Cloud bakery in Andheri, Mumbai. Delivering across Mumbai, Thane and Navi Mumbai, with pick-up available.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3">
            <ul className="space-y-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="link-draw inline-flex min-h-11 items-center text-[16px] text-cream/85 hover:text-cream">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <ul className="space-y-1">
              <li>
                <a href={WA_URL} target="_blank" rel="noreferrer" className="link-draw inline-flex min-h-11 items-center gap-2.5 text-[16px] text-cream/85 hover:text-cream">
                  <WhatsAppIcon className="h-5 w-5 text-gold" />
                  WhatsApp {WA_DISPLAY}
                </a>
              </li>
              <li>
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link-draw inline-flex min-h-11 items-center gap-2.5 text-[16px] text-cream/85 hover:text-cream">
                  <InstagramIcon className="h-5 w-5 text-gold" />
                  Instagram @cittacomida
                </a>
              </li>
            </ul>
            <p className="mt-4 text-[15px] leading-relaxed">Corporate and bulk gifting: message us on WhatsApp.</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-cream/10 pt-6 text-[14px] text-cream/55 md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} Citta Comida</span>
          <span>UPI and bank transfer · No cash on delivery</span>
        </div>
      </div>
    </footer>
  );
}
