"use client";

import { type JSX } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import Layout from "@components/Layout";
import TierListTab from "@components/tierlist/TierListTab";
import ViewTab from "@components/decorations/ViewTab";
import Meta from "@components/Meta";
import CommunityTierlists from "@components/CommunityTierlists";
import Link from "next/link";
import type { character } from "@generated/prisma-dump/client";
import type { Tierlist } from "@models/tiers";
import { TierlistContent } from "@components/tierlist/TierlistContent";

export interface TierlistsTabsProps {
  characters: character[];
  defaultTab: number;
  defaultPvpTab: number;
  pve: Tierlist[];
  pvp: Tierlist[];
  tierlists;
}

const TABS_MAPPING = {
  0: "pve",
  1: "pvp",
  2: "community",
};

export default function TierlistsTabs({
  defaultTab = 0,
  defaultPvpTab = 0,
  pve,
  pvp,
  tierlists,
  characters,
}: TierlistsTabsProps): JSX.Element {
  const tabIndex = defaultTab;
  const pvpTabIndex = defaultPvpTab;

  const handleTabsChange = (index) => {
    if (TABS_MAPPING[index]) {
      window.history.pushState(null, "", `/tierlists/${TABS_MAPPING[index]}`);
    }
  };

  const handlePvpTabsChange = (index) => {
    if (pvp?.[index]?.tierlist?.slug) {
      window.history.replaceState(
        null,
        "",
        `/tierlists/pvp/${pvp[index].tierlist.slug}`
      );
    }
  };

  // Database is empty.
  if (pve?.[0]?.items?.length === 0) {
    return (
      <Layout>
        <Meta
          title="Tier Lists"
          cover={
            defaultTab === 0
              ? "https://nierrein.guide/tierlists/cover-pve.jpg"
              : "https://nierrein.guide/tierlists/cover-pvp.jpg"
          }
        />

        <section>
          <h2 className="overlap">Tierlists</h2>

          <div className="text-right hidden lg:block">
            <Link
              href="/tools/tierlist-builder"
              passHref
              className="btn mb-4 md:mb-0 top-3 right-4 md:absolute"
            >
              Create a tierlist
            </Link>
          </div>

          <h2 className="text-center text-2xl">
            Database is being updated... Try again in 10 minutes.
          </h2>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <Meta
        title="Tier Lists"
        cover={
          defaultTab === 0
            ? "https://nierrein.guide/tierlists/cover-pve.jpg"
            : "https://nierrein.guide/tierlists/cover-pvp.jpg"
        }
      />

      <section>
        <h2 className="overlap">Tierlists</h2>

        <div className="text-right hidden lg:block">
          <Link
            href="/tools/tierlist-builder"
            passHref
            className="btn mb-4 md:mb-0 top-3 right-4 md:absolute"
          >
            Create a tierlist
          </Link>
        </div>

        <Tabs.Root
          defaultValue={tabIndex?.toString()}
          onValueChange={handleTabsChange}
        >
          <Tabs.List className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ViewTab
              value="0"
              imageSrc="/icons/tower.png"
              label="PvE"
            />
            <ViewTab
              value="1"
              imageSrc="/decorations/arena-emblem.png"
              label="PvP"
            />
            <ViewTab
              value="2"
              imageSrc="/icons/fancontent.png"
              label="Community"
            />
          </Tabs.List>

          {/* PvE */}
          <Tabs.Content value="0" className="mt-8">
            <TierlistContent
              tierlist={pve[0].tierlist}
              items={pve[0].items}
              characters={characters}
            />
          </Tabs.Content>

          {/* PvP */}
          <Tabs.Content value="1">
            <Tabs.Root
              className="mt-4 md:mt-0"
              defaultValue={pvpTabIndex?.toString()}
              onValueChange={handlePvpTabsChange}
            >
              <Tabs.List className="grid grid-cols-1 md:grid-cols-3 gap-y-1 mb-8">
                {pvp.map((tierlist, index) => (
                  <TierListTab
                    index={index}
                    key={tierlist.tierlist.tierlist_id}
                  >
                    {tierlist.tierlist.title}
                  </TierListTab>
                ))}
              </Tabs.List>

              {pvp.map((tierlist, index) => (
                <Tabs.Content
                  value={index?.toString()}
                  key={tierlist.tierlist.tierlist_id}
                >
                  <TierlistContent
                    tierlist={tierlist.tierlist}
                    items={tierlist.items}
                    characters={characters}
                  />
                </Tabs.Content>
              ))}
            </Tabs.Root>
          </Tabs.Content>

          <Tabs.Content value="2">
            <CommunityTierlists tierlists={tierlists} />
          </Tabs.Content>
        </Tabs.Root>
      </section>
    </Layout>
  );
}
