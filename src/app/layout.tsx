import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { BoxProvider } from "@/lib/box";
import BoxDrawer from "@/components/box/BoxDrawer";

export const metadata: Metadata = {
  title: "Citta Comida — Eggless, healthier bakery in Andheri, Mumbai",
  description:
    "Eggless cakes, cheesecakes, breads and cookies with no refined sugar and no refined flour. Baked in Andheri and delivered across Mumbai, Thane and Navi Mumbai. Order on WhatsApp.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Citta Comida", statusBarStyle: "default" },
  openGraph: {
    title: "Citta Comida — Healthier eggless bakes, Mumbai",
    description: "No refined sugar. No refined flour. Always eggless. Order on WhatsApp.",
    type: "website",
    images: ["https://cdn.shopify.com/s/files/1/0780/8968/3251/files/Black_Dark_Forest1_1.jpg?width=1200"],
  },
};

export const viewport: Viewport = { themeColor: "#fbf6ee" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* marks that scripts run, so the pinned scenes only stack into one screen when they can animate */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preconnect" href="https://cdn.shopify.com" />
      </head>
      <body className="flex min-h-full flex-col">
        <BoxProvider>
          {children}
          <BoxDrawer />
        </BoxProvider>
      </body>
    </html>
  );
}
