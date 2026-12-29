import DebrisPage from "./DebrisPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export default async function Page() {
  const debris = await cachedPrismaRead("dump", "debris", "findMany", {
    orderBy: {
      release_time: "desc",
    },
    include: {
      costume: {
        include: {
          character: true,
        },
      },
      character: true,
    },
  });

  const props = JSON.parse(JSON.stringify({ debris }));

  return <DebrisPage {...props} />;
}
