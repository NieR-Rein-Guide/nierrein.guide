"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@store/settings";
import { useRouter } from "next/navigation";

export function setRegionCookie(region: "GLOBAL" | "JP") {
  document.cookie = `region=${region}; path=/; max-age=31536000; samesite=lax`;
}

export function useRegionSync() {
  const router = useRouter();
  const region = useSettingsStore((s) => s.region);
  const setRegion = useSettingsStore((s) => s.setRegion);

  useEffect(() => {
    setRegionCookie(region);
  }, [region]);

  function changeRegion(newRegion: "GLOBAL" | "JP") {
    setRegion(newRegion);
    setRegionCookie(newRegion);
    router.refresh();
  }

  return { region, changeRegion };
}
