"use client";

import type { JSX } from "react";
import Meta from "@components/Meta";
import Layout from "@components/Layout";
import type { notification } from "@generated/prisma-dump/client";
import Notifications from "@components/Notifications";

interface NoticesProps {
  notifications: notification[];
}

export default function NoticesPage({
  notifications,
}: NoticesProps): JSX.Element {
  return (
    <Layout>
      <Meta
        title="Notices"
        description="A list of past and current in-game notices."
        cover="https://nierrein.guide/cover-notices.jpg"
      />

      <Notifications hasBtn={false} notifications={notifications} />
    </Layout>
  );
}
