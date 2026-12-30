"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type { event } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";
import classNames from "classnames";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { StoryContent } from "@components/stories/StoryContent";

interface Props {
  events: event[];
  initialEventId?: number | null;
}

export default function EventsStoriesPage({
  events,
  initialEventId,
}: Props): JSX.Element {
  const router = useRouter();

  const resolveEventId = (id: number | null | undefined): number =>
    events.some((event) => event.id === id) ? (id as number) : events[0].id;

  const [eventIndex, setEventIndex] = useState(() =>
    resolveEventId(initialEventId),
  );
  const [prevInitialEventId, setPrevInitialEventId] = useState(initialEventId);

  // Sync the selection when the URL changes (shared links, back/forward).
  if (prevInitialEventId !== initialEventId) {
    setPrevInitialEventId(initialEventId);
    setEventIndex(resolveEventId(initialEventId));
  }

  function handleEventChange(id: number) {
    setEventIndex(id);
    router.push(`/database/stories/events?event=${id}`);
  }

  const currentEvent = events.find((e) => e.id === eventIndex);
  const currentStories = (currentEvent?.stories ?? []) as {
    story: string;
    image_path: string;
  }[];

  return (
    <Layout>
      <Meta
        title="Events stories - Database"
        description="Events stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <div>
          <div
            className="entity-grid"
            role="tablist"
            aria-label="Select an event"
          >
            {events.map((event) => (
              <button
                key={event.id}
                role="tab"
                aria-selected={event.id === eventIndex}
                className={classNames(
                  "entity-grid__item",
                  event.id === eventIndex && "entity-grid__item--active",
                )}
                onClick={() => handleEventChange(event.id)}
              >
                {event.image_path && (
                  <img
                    className="entity-grid__image"
                    src={`${CDN_URL}${event.image_path}.png`}
                    alt=""
                    loading="lazy"
                  />
                )}
                <span className="entity-grid__name">{event.name}</span>
              </button>
            ))}
          </div>

          {currentEvent && currentStories.length > 0 && (
            <article className="relative bordered bg-grey-dark p-6 md:p-10">
              <StoryContent
                stories={currentStories}
                title={currentEvent.name}
                subtitle="Event story"
              />
            </article>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
