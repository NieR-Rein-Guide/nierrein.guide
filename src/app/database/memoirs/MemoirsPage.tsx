"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Image from "next/image";
import { CDN_URL } from "@config/constants";
import * as Tabs from "@radix-ui/react-tabs";
import TierListTab from "@components/tierlist/TierListTab";
import slug from "slugg";
import { useState } from "react";
import type { memoir, memoir_series } from "@generated/prisma-dump/client";
import DatabaseNavbar from "@components/DatabaseNavbar";
import Chip from "@mui/material/Chip";
import type { Event } from "@models/types";
import { EventItem } from "@components/events/EventsListing";

interface MemoirByDungeonsInterface {
  name: string;
  series: number[];
  image_path: string;
  memoirs: (memoir_series & {
    memoir: memoir[];
  })[];
}

interface MemoirByVariationInterface {
  name: string;
  eventId: number;
  image_path: string;
  event: Event;
  memoirs: (memoir & {
    serie: memoir_series;
  })[];
}

interface DatabaseMemoirsProps {
  memoirs: (memoir_series & { memoir: memoir[] })[];
  memoirsByDungeons: MemoirByDungeonsInterface[];
  memoirsByVariations: MemoirByVariationInterface[];
}

const TABS = [
  {
    index: 0,
    label: "By dungeons",
    slug: slug("By dungeons"),
  },
  {
    index: 1,
    label: "By variations",
    slug: slug("By variations"),
  },
  {
    index: 2,
    label: "By sets",
    slug: slug("By sets"),
  },
];

export default function MemoirsPage({
  memoirs,
  memoirsByDungeons,
  memoirsByVariations,
}: DatabaseMemoirsProps): JSX.Element {
  const [, setTabIndex] = useState(0);

  return (
    <Layout hasContainer={false} className="overflow-x-auto max-w-7xl">
      <Meta
        title="Memoirs - Database"
        description="All memoirs in the game."
        cover="https://nierrein.guide/database/memoirs.jpg"
      />

      <section className="p-6">
        <DatabaseNavbar />

        <Tabs.Root
          className="mt-4"
          defaultValue={TABS[0].slug}
          onChange={(e) =>
            setTabIndex(Number((e.target as unknown as HTMLInputElement).value))
          }
        >
          <Tabs.List className="grid md:grid-cols-3 gap-8 mb-8">
            {TABS.map((tab) => (
              <TierListTab key={tab.slug} index={tab.slug}>
                {tab.label}
              </TierListTab>
            ))}
          </Tabs.List>

          <Tabs.Content value={TABS[0].slug} className="space-y-16">
            {memoirsByDungeons.map((dungeon) => (
              <div key={dungeon.name}>
                <div className="flex flex-col justify-center items-center">
                  <Image
                    src={dungeon.image_path}
                    height={424}
                    width={348}
                    alt={dungeon.name}
                  />

                  <h3 className="text-3xl mt-2 mb-6">{dungeon.name}</h3>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  {dungeon.memoirs.map((serie) => (
                    <div
                      key={serie.memoir_series_id}
                      className="flex flex-col items-center justify-center bg-grey-dark border border-beige/50 p-4 w-full"
                    >
                      <h3 className="text-beige text-center text-3xl mb-2">
                        {serie.name}
                      </h3>
                      <div className="hidden md:flex flex-col items-center gap-2 mt-1">
                        <Chip
                          label={serie.large_set_description}
                          color="primary"
                        />
                        <Chip
                          className="text-xs"
                          label={`2 pieces: ${serie.small_set_description}`}
                          variant="outlined"
                        />
                      </div>

                      <div className="md:hidden text-center">
                        <p className="text-sm text-beige-text">
                          {serie.large_set_description}
                        </p>
                        <p className="text-xs text-beige-text mt-2">
                          2 pieces: {serie.small_set_description}
                        </p>
                      </div>
                      <div
                        key={serie.memoir_series_id}
                        className="flex flex-wrap justify-center gap-4 mt-6 max-w-sm mx-auto border-beige/20"
                      >
                        {serie.memoir.map((memoir) => (
                          <div className="relative" key={memoir.memoir_id}>
                            <div className="mx-auto h-16 w-16 md:h-24 md:w-24">
                              <Image
                                style={{ width: "100%", height: "auto" }}
                                width={96}
                                height={96}
                                src={`${CDN_URL}${memoir.image_path_base}full.png`}
                                alt={memoir.name}
                              />
                            </div>
                            <a
                              href={`/database/stories/memoirs?memoir_series_id=${memoir.series_id}`}
                              className="hidden text-xs font-mono z-10 text-shadow text-beige md:inline-block md:w-28 text-center hover:underline"
                            >
                              {memoir.name}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Tabs.Content>
          <Tabs.Content value={TABS[1].slug} className="space-y-16">
            {memoirsByVariations.map((variation) => (
              <div key={variation.name}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <EventItem {...variation.event} />

                  <div
                    key={variation.eventId}
                    className="flex flex-col items-center justify-center bg-grey-dark border border-beige/50 p-4 w-full"
                  >
                    <h3 className="text-beige text-3xl">
                      {variation.memoirs[0].serie.name}
                    </h3>
                    <div className="hidden md:flex flex-col items-center gap-2 mt-1">
                      <Chip
                        label={variation.memoirs[0].serie.large_set_description}
                        color="primary"
                      />
                      <Chip
                        className="text-xs"
                        label={`2 pieces: ${variation.memoirs[0].serie.small_set_description}`}
                        variant="outlined"
                      />
                    </div>

                    <div className="md:hidden text-center">
                      <p className="text-sm text-beige-text">
                        {variation.memoirs[0].serie.large_set_description}
                      </p>
                      <p className="text-xs text-beige-text mt-2">
                        2 pieces:{" "}
                        {variation.memoirs[0].serie.small_set_description}
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-4 mt-2 max-w-sm mx-auto border-beige/20">
                      {variation.memoirs.map((memoir) => (
                        <div className="relative" key={memoir.memoir_id}>
                          <div className="mx-auto h-16 w-16 md:h-24 md:w-24">
                            <Image
                              style={{ width: "100%", height: "auto" }}
                              width={96}
                              height={96}
                              src={`${CDN_URL}${memoir.image_path_base}full.png`}
                              alt={memoir.name}
                            />
                          </div>
                          <a
                            href={`/database/stories/memoirs?memoir_series_id=${memoir.series_id}`}
                            className="hidden text-xs font-mono z-10 text-shadow text-beige md:inline-block md:w-28 text-center hover:underline"
                          >
                            {memoir.name}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Tabs.Content>
          <Tabs.Content value={TABS[2].slug}>
            <div className="grid grid-cols-1 md:grid-cols-2 place-items-center text-center gap-8">
              {memoirs.map((memoir) => (
                <div
                  key={memoir.memoir_series_id}
                  className="bg-grey-dark border border-beige/50 p-4 w-full"
                >
                  <h3 className="text-beige text-3xl">{memoir.name}</h3>
                  <div className="hidden md:flex flex-col items-center gap-2 mt-1">
                    <Chip
                      label={memoir.large_set_description}
                      color="primary"
                    />
                    <Chip
                      className="text-xs"
                      label={`2 pieces: ${memoir.small_set_description}`}
                      variant="outlined"
                    />
                  </div>

                  <div className="md:hidden text-center">
                    <p className="text-sm text-beige-text">
                      {memoir.large_set_description}
                    </p>
                    <p className="text-xs text-beige-text mt-2">
                      2 pieces: {memoir.small_set_description}
                    </p>
                  </div>

                  <div className="flex justify-center gap-2 mt-4">
                    {memoir.memoir
                      .filter((memoir) => !memoir.is_variation_memoir)
                      .map((memoir) => (
                        <div className="relative" key={memoir.memoir_id}>
                          <div className="mx-auto h-16 w-16 md:h-24 md:w-24">
                            <Image
                              style={{ width: "100%", height: "auto" }}
                              width={96}
                              height={96}
                              src={`${CDN_URL}${memoir.image_path_base}full.png`}
                              alt={memoir.name}
                            />
                          </div>
                          <a
                            href={`/database/stories/memoirs?memoir_series_id=${memoir.series_id}`}
                            className="hidden text-xs font-mono z-10 text-shadow text-beige md:inline-block md:w-28 text-center hover:underline"
                          >
                            {memoir.name}
                          </a>
                        </div>
                      ))}
                  </div>
                  {memoir.memoir.some((mem) => mem.is_variation_memoir) && (
                    <h2 className="text-beige text-2xl mt-4 underline">
                      Variation memoirs
                    </h2>
                  )}
                  <div className="flex flex-wrap justify-center gap-4 mt-2 max-w-sm mx-auto border-l border-r border-beige/20">
                    {memoir.memoir
                      .filter((mem) => mem.is_variation_memoir)
                      .sort((a, b) => a.memoir_id - b.memoir_id)
                      .map((mem) => (
                        <div className="relative" key={mem.memoir_id}>
                          <div className="mx-auto h-16 w-16 md:h-24 md:w-24">
                            <Image
                              style={{ width: "100%", height: "auto" }}
                              width={96}
                              height={96}
                              src={`${CDN_URL}${mem.image_path_base}full.png`}
                              alt={mem.name}
                            />
                          </div>
                          <a
                            href={`/database/stories/memoirs?memoir_series_id=${mem.series_id}`}
                            className="hidden text-xs font-mono z-10 text-shadow text-beige md:inline-block md:w-28 text-center hover:underline"
                          >
                            {mem.name}
                          </a>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </Tabs.Content>
        </Tabs.Root>
      </section>
    </Layout>
  );
}
