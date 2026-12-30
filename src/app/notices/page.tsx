import NoticesPage from "./NoticesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const notifications = await cachedPrismaRead(
    "nrg",
    "notification",
    "findMany",
    {
      orderBy: {
        release_time: { sort: "desc", nulls: "last" },
      },
      select: {
        information_type: true,
        notification_id: true,
        release_time: true,
        thumbnail_path: true,
        title: true,
      },
    },
  );

  const props = { notifications };

  return <NoticesPage {...props} />;
}
