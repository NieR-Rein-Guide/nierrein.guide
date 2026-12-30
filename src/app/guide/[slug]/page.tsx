import GuidePage from "./GuidePage";
import { getGuideBySlug } from "@models/guide";
import { notFound } from "next/navigation";
export const instant = false;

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
