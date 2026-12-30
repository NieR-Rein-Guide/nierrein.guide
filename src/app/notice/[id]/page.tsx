import NoticePage from "./NoticePage";
import { notFound } from "next/navigation";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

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

  const props = { notification };

  return <NoticePage {...props} />;
}
