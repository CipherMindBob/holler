// One route renders every page: "/" -> content/pages/home.json, "/pricing" -> pricing.json
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage, listSlugs } from "@/lib/pages";
import { RenderBlocks } from "@/blocks/render-blocks";

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false; // only pages that exist at build time

export function generateStaticParams() {
  return listSlugs().map((s) => ({ slug: s === "home" ? [] : [s] }));
}

function slugFrom(slug?: string[]) {
  return slug?.length ? slug.join("/") : "home";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPage(slugFrom((await params).slug));
  return page ? { title: page.title, description: page.description } : {};
}

export default async function Page({ params }: Props) {
  const page = getPage(slugFrom((await params).slug));
  if (!page) notFound();
  return <RenderBlocks blocks={page.blocks} />;
}