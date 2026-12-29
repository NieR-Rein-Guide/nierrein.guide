import NoticePage from "./NoticePage";
import { notFound } from "next/navigation";
import { cachedPrismaRead } from "@libs/cached-prisma";

export async function generateStaticParams() {
  const notifications = await cachedPrismaRead(
    "nrg",
    "notification",
    "findMany",
    {
      select: {
        notification_id: true,
      },
    },
  );

  const params = notifications.map((notification) => ({
    id: `${notification.notification_id}`,
  }));

  return params.length ? params : [{ id: "__placeholder__" }];
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const notificationId = Number(id);

  if (!Number.isInteger(notificationId)) notFound();

  const notification = await cachedPrismaRead(
    "nrg",
    "notification",
    "findFirst",
    {
      where: {
        notification_id: notificationId,
      },
    },
  );

  if (!notification) {
    notFound();
  }

  const props = JSON.parse(JSON.stringify({ notification }));

  return <NoticePage {...props} />;
}
