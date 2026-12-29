import GuidePage from "./GuidePage";
import { getAllGuides, getGuideBySlug } from "@models/guide";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const guides = await getAllGuides();

  const params = guides.map((guide) => ({
    slug: guide.attributes.slug,
  }));

  return params.length ? params : [{ slug: "__placeholder__" }];
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  return <GuidePage guide={guide} />;
}
