"use client";

import type { Event } from "@models/types";
import { useEffect, useRef } from "react";
import type { Timeline } from "vis-timeline/standalone";
import BtnSecondary from "./btn/secondary";
import { useMedia } from "react-use";
import { EventsListing } from "@components/events/EventsListing";
import { useSettingsStore } from "@store/settings";
import { eventsTypes } from "@utils/eventsTypes";

const GROUPS = Object.entries(eventsTypes).map(([, group]) => group.label);

const groups = GROUPS.map((group, id) => ({
  id,
  content: group,
}));

export default function EventsTimeline({
  items,
  hasBtn = false,
}: {
  items: Event[];
  hasBtn?: boolean;
}) {
  const isMobile = useMedia("(max-width: 1279px)", true);
  const eventsDisplayType = useSettingsStore(
    (state) => state.eventsDisplayType,
  );
  const visualization = useRef(null);

  /**
   * Events listing
   */
  const eventsGroups: Record<string, Event[]> = items.reduce(
    (acc, item) => {
      for (const group of GROUPS) {
        if (acc[group].length < 2 && item.attributes.title.includes(group)) {
          acc[group].push(item);
        }
      }
      return acc;
    },
    Object.fromEntries(GROUPS.map((group): [string, Event[]] => [group, []])),
  );

  // Same output as the previous .filter().reverse().slice(-2) chain:
  // the first two matches per group, in reverse order.
  for (const group of GROUPS) {
    eventsGroups[group].reverse();
  }

  /**
   * Timeline
   */
  const visItems = items.map((item, id) => {
    const associatedGroup = groups.find((group) =>
      item.attributes.title.includes(group.content),
    );

    const visItem = {
      id,
      content: item.attributes.title,
      start: item.attributes.start_date,
      end: item.attributes.end_date,
      group: associatedGroup?.id,
      selectable: false,
      className: "bg-beige",
      limitSize: false,
      slug: item.attributes.slug,
      image:
        item.attributes.image.data.attributes.formats.large?.url ??
        item.attributes.image.data.attributes.formats.medium?.url ??
        item.attributes.image.data.attributes.formats.small?.url ??
        item.attributes.image.data.attributes.formats.thumbnail.url,
    };

    return visItem;
  });

  useEffect(() => {
    if (!visualization.current || eventsDisplayType === "listing" || isMobile) {
      return;
    }

    let cancelled = false;
    let timeline: Timeline | undefined;

    async function createTimeline() {
      const { Timeline: TimelineConstructor } = await import(
        "vis-timeline/standalone"
      );
      if (cancelled || !visualization.current) return;

      timeline = new TimelineConstructor(visualization.current, visItems, {
        start: visItems[visItems.length - 1].end,
        horizontalScroll: true,
        zoomKey: "ctrlKey",
        orientation: "top",
        zoomMax: 31 * 24 * 60 * 60 * 1000,
        dataAttributes: ["image"],
        template: (item) => {
          return `<a href="/event/${item.slug}">
            <h4>${item.content}</h4>
            <img src="${item.image}" />
          </a>`;
        },
      });
      timeline.setGroups(groups);
    }

    createTimeline();

    return () => {
      cancelled = true;
      timeline?.destroy();
    };
  }, [visualization, eventsDisplayType, isMobile]);

  if (isMobile || eventsDisplayType === "listing") {
    return (
      <div className="px-4 md:px-0">
        {GROUPS.map((group) => {
          const events = eventsGroups[group];
          if (events.length === 0) return null;
          return (
            <EventsListing
              key={group}
              label={group}
              events={events}
              containerClasses="my-8"
              cardClasses="grid grid-cols-1"
              type={group}
              cardContainerClasses="grid grid-cols-1 lg:grid-cols-2 gap-16"
            />
          );
        })}
      </div>
    );
  }

  return (
    <div>
      <div className="min-h-[10rem]" ref={visualization}></div>
      {hasBtn && (
        <div className="flex justify-center mt-8">
          <BtnSecondary href="/events">See all events</BtnSecondary>
        </div>
      )}
    </div>
  );
}
