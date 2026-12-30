"use client";

import dynamic from "next/dynamic";
import type { JSX } from "react";
import type { Event } from "@models/types";

const EventsTimeline = dynamic(() => import("@components/EventsTimeline"), {
  ssr: false,
});
const DailyInfoWithNoSSR = dynamic(() => import("@components/DailyQuests"), {
  ssr: false,
});

export function EventsTimelineClient({
  items,
}: {
  items: Event[];
}): JSX.Element {
  return <EventsTimeline items={items} />;
}

export function DailyInfoClient(): JSX.Element {
  return <DailyInfoWithNoSSR />;
}
