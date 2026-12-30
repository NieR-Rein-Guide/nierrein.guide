import Notice from "@components/Notice";
import { notification } from "@generated/prisma-dump/client";
import BtnSecondary from "./btn/secondary";

import type { JSX } from "react";

export default function Notifications({
  notifications,
  hasBtn = true,
}: {
  notifications: notification[];
  hasBtn?: boolean;
}): JSX.Element {
  const notificationsTypes = new Set();

  notifications.forEach((notification) =>
    notificationsTypes.add(notification.information_type)
  );

  return (
    <div>
      <section>
        <h2 className="overlap">In game notices</h2>

        <div className="flex flex-col gap-y-8">
          {notifications.map((notification) => (
            <Notice key={notification.notification_id} {...notification} />
          ))}
        </div>
      </section>

      {hasBtn && (
        <div className="flex justify-center mt-8">
          <BtnSecondary href="/notices">See more notices</BtnSecondary>
        </div>
      )}
    </div>
  );
}
