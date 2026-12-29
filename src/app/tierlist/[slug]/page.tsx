import TierListPage from "./TierListPage";
import { notFound } from "next/navigation";
import { getTierlist } from "@models/tiers";
import { cachedPrismaRead } from "@libs/cached-prisma";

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
  const props = JSON.parse(JSON.stringify({ tierlist, items, characters }));

  return <TierListPage {...props} />;
}

export async function generateStaticParams() {
  const tierlists = await cachedPrismaRead("nrg", "tierlists", "findMany", {
    where: {
      is_unlisted: false,
      votes: {
        gt: 10,
      },
    },
    select: {
      slug: true,
    },
  });

  const params = tierlists.map((tierlist) => ({ slug: tierlist.slug }));
  return params.length ? params : [{ slug: "__placeholder__" }];
}
