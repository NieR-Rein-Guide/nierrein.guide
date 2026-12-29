import NoticesPage from "./NoticesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export default async function Page() {
  console.log("Revalidating notices data props.");

  const notifications = await cachedPrismaRead(
    "nrg",
    "notification",
    "findMany",
    {
      orderBy: {
        release_time: "desc",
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

  const props = JSON.parse(JSON.stringify({ notifications }));

  return <NoticesPage {...props} />;
}
