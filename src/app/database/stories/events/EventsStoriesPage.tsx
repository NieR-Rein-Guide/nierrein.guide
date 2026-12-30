"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import type { event } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Squares from "@components/decorations/Squares";
import StoriesLayout from "@components/Layout/StoriesLayout";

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
  const [prevInitialEventId, setPrevInitialEventId] =
    useState(initialEventId);

  // Sync the selection when the URL changes (shared links, back/forward).
  if (prevInitialEventId !== initialEventId) {
    setPrevInitialEventId(initialEventId);
    setEventIndex(resolveEventId(initialEventId));
  }

  function handleEventChange(id: number) {
    setEventIndex(id);
    router.push(`/database/stories/events?event=${id}`);
  }

  return (
    <Layout>
      <Meta
        title="Events stories - Database"
        description="Events stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <nav className="mb-16">
        <Link href="/database" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Return to Database</span>
        </Link>
      </nav>

      <StoriesLayout>
        <div className="relative">
          <div className="flex items-center gap-y-4 gap-x-4 bg-grey-dark border border-beige/50 p-4 mb-8">
            <FormControl className="flex-1">
              <InputLabel id="season-index">Event</InputLabel>
              <Select
                labelId="season-index"
                value={eventIndex}
                label="Type"
                onChange={(e) => {
                  handleEventChange(e.target.value);
                }}
              >
                {events.map((event) => (
                  <MenuItem
                    className="flex items-center justify-between"
                    key={event.id}
                    value={event.id}
                  >
                    <span>{event.name}</span>
                    <img
                      className="h-16"
                      src={`${CDN_URL}${event.image_path}.png`}
                      alt={event.name}
                      loading="lazy"
                    />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <article className="relative bordered bg-grey-dark p-4 rounded-lg">
            <Squares />
            {events
              .filter((event) => event.id === eventIndex)
              .map((event) => (
                <div key={event.id}>
                  {((event.stories ?? []) as { story: string; image_path: string }[]).map(
                    ({ story, image_path }, index) => (
                    <div key={index} className="my-4">
                      <img
                        className="mb-4"
                        src={`${CDN_URL}${image_path}`}
                        alt={`Story ${index + 1} image`}
                        loading="lazy"
                      />
                      <p
                        className="whitespace-pre-wrap mb-4 pl-4"
                        dangerouslySetInnerHTML={{
                          __html: story,
                        }}
                      ></p>
                    </div>
                  ))}
                </div>
              ))}
          </article>
        </div>
      </StoriesLayout>
    </Layout>
  );
}
