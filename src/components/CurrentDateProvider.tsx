"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

const CurrentDateContext = createContext<number | null>(null);

export function CurrentDateProvider({
  timestamp,
  children,
}: {
  timestamp: number;
  children: ReactNode;
}) {
  return (
    <CurrentDateContext.Provider value={timestamp}>
      {children}
    </CurrentDateContext.Provider>
  );
}

export function useCurrentTimestamp(): number {
  const timestamp = useContext(CurrentDateContext);

  if (timestamp === null) {
    throw new Error(
      "useCurrentTimestamp must be used within CurrentDateProvider",
    );
  }

  return timestamp;
}

export function useCurrentDate(): Date {
  const timestamp = useCurrentTimestamp();

  return useMemo(() => new Date(timestamp), [timestamp]);
}
