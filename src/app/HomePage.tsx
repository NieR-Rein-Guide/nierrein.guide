"use client";

import type { JSX } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import Layout from "@components/Layout";
import JoinUs from "@components/JoinUs";
import Meta from "@components/Meta";
import { Guide, Event } from "@models/types";
import BtnSecondary from "@components/btn/secondary";
import type { character, costume, weapon } from "@generated/prisma-dump/client";
import type { loadouts, notification } from "@generated/prisma-nrg/client";
import LoadoutListingItem from "@components/LoadoutListingItem";
import NewCostumes from "@components/NewCostumes";
import NewWeapons from "@components/NewWeapons";
import NewNotices from "@components/NewNotices";
import EventsHeader from "@components/EventsHeader";
import Statistics from "@components/Statistics";
import { RiGithubFill } from "react-icons/ri";

const EventsTimeline = dynamic(() => import("@components/EventsTimeline"), {
  ssr: false,
});
const DailyInfoWithNoSSR = dynamic(() => import("@components/DailyQuests"), {
  ssr: false,
});

const EMPTY_ARRAY: never[] = [];

type Costume = costume & {
  character: character;
  weapon: weapon;
};

type Weapon = weapon & {
  costume?: (costume & { character: character }) | null;
};

interface HomeProps {
  featuredGuides?: Guide[];
  events?: Event[];
  recentCostumes?: Costume[];
  recentWeapons?: Weapon[];
  notifications?: notification[];
  loadouts?: loadouts[];
}

export default function HomePage({
  events = EMPTY_ARRAY,
  recentCostumes = EMPTY_ARRAY,
  recentWeapons = EMPTY_ARRAY,
  notifications = EMPTY_ARRAY,
  loadouts = EMPTY_ARRAY,
}: HomeProps): JSX.Element {
  return (
    <Layout hasContainer={false}>
      <Meta />

      <div className="flex flex-col gap-x-12 gap-y-16 md:gap-y-32">
        <div className="relative bg-grey-dark border-y border-beige/50 lg:pt-16 pb-8">
          <div className="container">
            <div className="absolute -top-4">
              <div className="absolute">
                <h3 className="relative mb-4">
                  <span className="absolute left-12 inline-block text-2xl -top-5">
                    Notices
                  </span>
                  <Image
                    className="max-w-none"
                    src="/decorations/parts_decoration_head.png"
                    alt=""
                    width={134}
                    height={29}
                  />
                </h3>
              </div>
            </div>
          </div>
          <div className="container">
            <NewNotices notifications={notifications} />
          </div>
        </div>

        <div className="container">
          <EventsHeader />
        </div>
        <EventsTimeline items={events} />

        <div className="overflow-x-hidden">
          <div className="bg-grey-dark border-y border-beige/50">
            <NewCostumes costumes={recentCostumes} />
          </div>
          <div className="bg-grey-dark border-y border-beige/50">
            <NewWeapons weapons={recentWeapons} />
          </div>
        </div>

        {/* LOADOUTS */}
        <div className="container">
          <section>
            <h2 className="overlap">Most popular loadouts</h2>
            <div className="grid grid-cols-1 place-items-center md:grid-cols-2 lg:grid-cols-3 gap-8">
              {loadouts.length === 0 && (
                <div className="bg-grey-dark text-beige transition-colors w-full border-b border-beige-inactive/50 p-8 text-center rounded-lg md:col-span-2 lg:col-span-3">
                  <Image
                    className="inline-block"
                    src="/decorations/fio-confused.png"
                    alt="Fio confused"
                    width={120}
                    height={120}
                  />

                  <p className="mt-4">Sorry, no loadouts found.</p>
                  <div className="flex justify-center mt-4">
                    <Link
                      href="/tools/loadout-builder"
                      passHref
                      className="btn"
                    >
                      Create one!
                    </Link>
                  </div>
                </div>
              )}

              {loadouts.map((loadout) => (
                <LoadoutListingItem key={loadout.loadout_id} {...loadout} />
              ))}
            </div>
          </section>
          <div className="flex justify-center mt-8">
            <BtnSecondary href="/loadouts">See all loadouts</BtnSecondary>
          </div>
        </div>

        <div className="container">
          <DailyInfoWithNoSSR />
        </div>

        <Statistics />

        <div className="container">
          <div className="bg-grey-lighter rounded-lg pt-8 px-4 pb-64 border border-beige/50"></div>

          <div className="grid grid-cols-1 gap-y-4 md:grid-cols-2 md:px-24 -mt-64">
            <div className="text-center md:max-w-md">
              <div className="p-4 pb-6 bg-grey-dark max-w-xs mx-auto rounded-xl">
                <div className="flex items-center justify-center mb-6">
                  <Image
                    className="h-10 w-10"
                    src="/images/mama-direct.png"
                    alt="Mama"
                    width={40}
                    height={40}
                  />

                  <h4 className="text-xl ml-2">
                    Mama
                    <span className="inline-block p-1 bg-[#5865F2] rounded-md text-xs font-labor ml-2 text-white">
                      BOT
                    </span>
                  </h4>
                </div>
                <div className="flex items-center justify-center gap-x-3">
                  <button
                    disabled
                    className="rounded-xs bg-[#5865F2]/40 text-white/50 cursor-not-allowed text-sm py-2 px-8 text-center"
                  >
                    Add to Server
                  </button>
                  <a
                    href="https://github.com/NieR-Rein-Guide/mama-discord-bot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-x-2 rounded-xs border border-beige/20 bg-grey-dark hover:border-beige/50 text-beige-inactive hover:text-beige transition ease-out-cubic text-sm py-2 px-4"
                    aria-label="Mama Discord Bot GitHub repository"
                  >
                    <RiGithubFill className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                </div>
                <p className="text-xs text-beige-dark mt-3 text-center">
                  Mama has reached end of service and is no longer available.
                </p>
              </div>
              <Image
                className="w-full h-auto px-8 md:px-0 mt-8 rounded-lg transition-transform transform hover:-translate-y-2"
                src="/images/mama-costume.jpg"
                alt="Mama Costume Embed"
                width={497}
                height={623}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            </div>
            <Image
              className="w-full h-auto px-8 md:px-0 rounded-lg transition-transform transform hover:-translate-y-2"
              src="/images/mama-weapon.jpg"
              alt="Mama Weapon Embed"
              width={581}
              height={606}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>
        </div>
        <div className="container">
          <JoinUs />
        </div>
      </div>
    </Layout>
  );
}
