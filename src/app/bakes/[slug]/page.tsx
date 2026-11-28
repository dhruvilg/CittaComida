import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products } from "@/data/products";
import { sized } from "@/lib/site";
import BakeDetail from "@/components/BakeDetail";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bakes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.name} — Citta Comida, Mumbai`;
  return {
    title,
    description: `${p.tagline} ${p.description}`.slice(0, 160),
    openGraph: { title, description: p.tagline, images: [sized(p.image, 1200)], type: "website" },
  };
}

export default async function BakePage({ params }: PageProps<"/bakes/[slug]">) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const related = products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 3);
  return <BakeDetail slug={p.slug} related={related.map((r) => r.slug)} />;
}
