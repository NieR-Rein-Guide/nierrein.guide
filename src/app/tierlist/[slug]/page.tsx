import TierListPage from "./TierListPage";
import { notFound } from "next/navigation";
import { getTierlist } from "@models/tiers";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface TierListPageProps {
  params: Promise<{ slug: string }>;
}

export default async function Page({ params }: TierListPageProps) {
  const { slug } = await params;
  const { tierlist, items } = await getTierlist({ slug });
  if (!tierlist) notFound();

  const characters = await cachedPrismaRead(
    "dump",
    "character",
    "findMany",
    {},
  );
  const props = { tierlist, items, characters };

  return <TierListPage {...props} />;
}
