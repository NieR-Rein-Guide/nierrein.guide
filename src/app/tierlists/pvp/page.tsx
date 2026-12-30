import { Suspense } from "react";
import Loading from "../loading";
import TierlistsPageClient from "../TierlistsPageClient";

export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <TierlistsPageClient defaultTab={1} />
    </Suspense>
  );
}
