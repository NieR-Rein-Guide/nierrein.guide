"use client";

import type { JSX } from "react";
import Image from "next/image";
import Meta from "@components/Meta";
import * as Tabs from "@radix-ui/react-tabs";
import Layout from "@components/Layout";
import { Event } from "@models/types";
import TierlistTab from "@components/tierlist/TierListTab";
import { EventsListing } from "@components/events/EventsListing";
import { useCurrentTimestamp } from "@components/CurrentDateProvider";

interface EventsPageProps {
  events: Event[];
  groups: Record<string, { events: Event[]; label: string }>;
}

export default function Events({
  events,
  groups,
}: EventsPageProps): JSX.Element {
  const currentTimestamp = useCurrentTimestamp();
  const GROUPS = Object.entries(groups);

  return (
    <Layout>
      <Meta
        title="Events"
        description="A list of all past and current events."
        cover="https://nierrein.guide/cover-events.jpg"
      />

      <section>
        <h2 className="overlap">Events</h2>
        <Tabs.Root
          className="grid items-start md:grid-cols-12"
          defaultValue="All"
        >
          <div className="events-tabs-wrapper min-w-0 md:col-span-2 md:sticky md:top-16">
            <Tabs.List className="events-tabs-list">
              <TierlistTab className="md:w-full" index="All">
                <span className="text-base text-shadow text-white">All</span>
              </TierlistTab>

              {GROUPS.map(([, value]) => {
                const activeEvents: Event[] = value.events.filter(
                  (item: Event) =>
                    new Date(item.attributes.end_date).getTime() >
                    currentTimestamp,
                );

                return (
                  <TierlistTab
                    key={value.label}
                    index={value.label}
                    className="md:w-full"
                  >
                    <span className="text-base text-shadow text-white">
                      {value.label}
                    </span>
                    {activeEvents?.length > 0 && (
                      <span className="absolute top-0 right-4 md:-top-4 md:-right-4 text-xs mt-2">
                        <Image src="/icons/costumes/awaken_rank_icon_default.png" alt="" width={16} height={16} />
                        <span className="font-labor absolute left-1/2 top-1/2 transform -translate-y-1/2 -translate-x-1/2 font-semibold text-white">
                          {activeEvents.length}
                        </span>
                      </span>
                    )}
                  </TierlistTab>
                );
              })}
            </Tabs.List>
          </div>

          <div className="mt-12 min-w-0 md:mt-0 md:col-span-10">
            <Tabs.Content value="All">
              <EventsListing
                type="all"
                containerClasses="md:px-12"
                label="All events"
                events={events}
              />
            </Tabs.Content>

            {GROUPS.map(([type, value]) => (
              <Tabs.Content key={value.label} value={value.label}>
                <EventsListing
                  type={type}
                  containerClasses="md:px-12"
                  label={value.label}
                  events={value.events}
                />
              </Tabs.Content>
            ))}
          </div>
        </Tabs.Root>
      </section>
    </Layout>
  );
}
