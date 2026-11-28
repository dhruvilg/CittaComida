import type { Product } from "@/data/products";

export const WA_NUMBER = "919004439235";
export const WA_DISPLAY = "+91 90044 39235";
export const WA_URL = `https://wa.me/${WA_NUMBER}`;
export const INSTAGRAM_URL = "https://www.instagram.com/cittacomida";

export const waText = (text: string) => `${WA_URL}?text=${encodeURIComponent(text)}`;

export const orderLink = (p?: Product, option?: string) =>
  p
    ? waText(`Hi Citta Comida! I'd like to order: ${p.name}${option ? ` (${option})` : ""}. Delivery date and address to follow.`)
    : waText("Hi Citta Comida! I'd like to place an order.");

/** Shopify CDN resizes on the fly: swap the width parameter. */
export const sized = (url: string, w: number) => url.replace(/width=\d+/, `width=${w}`);
export const srcSet = (url: string, widths = [400, 700, 1000, 1400]) =>
  widths.map((w) => `${sized(url, w)} ${w}w`).join(", ");
