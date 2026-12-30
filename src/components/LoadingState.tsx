import LoadingIcon from "@components/LoadingIcon";

import type { JSX } from "react";

interface LoadingStateProps {
  message?: string;
}

export default function LoadingState({
  message = "Loading...",
}: LoadingStateProps): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center py-32 gap-y-6">
      <LoadingIcon width={96} height={96} />
      <p className="text-beige-inactive">{message}</p>
    </div>
  );
}
