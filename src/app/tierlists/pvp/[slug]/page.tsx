import { Suspense } from "react";
import Loading from "../../loading";
import TierlistsPageClient from "../../TierlistsPageClient";

export const instant = false;

interface PvpTierlistPageProps {
  params: Promise<{ slug: string }>;
}

export default async function Page({ params }: PvpTierlistPageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={<Loading />}>
      <TierlistsPageClient defaultTab={1} pvpSlug={slug} />
    </Suspense>
  );
}
