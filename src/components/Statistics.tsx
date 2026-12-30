"use client";

import type { JSX } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDistance } from "date-fns";
import { RiGithubFill, RiBarChartFill } from "react-icons/ri";
import statsData from "../data/stats.json";

const ATTRIBUTE_ICONS: Record<string, string> = {
  FIRE: "/icons/elements/fire.png",
  WATER: "/icons/elements/water.png",
  WIND: "/icons/elements/wind.png",
  LIGHT: "/icons/elements/light.png",
  DARK: "/icons/elements/dark.png",
};

const WEAPON_TYPE_ICONS: Record<string, string> = {
  SWORD: "/icons/weapons/1h-sword.png",
  BIG_SWORD: "/icons/weapons/2h-sword.png",
  FIST: "/icons/weapons/fist.png",
  GUN: "/icons/weapons/gun.png",
  SPEAR: "/icons/weapons/spear.png",
  STAFF: "/icons/weapons/staff.png",
};

const RARITY_ICONS: Record<string, string> = {
  NORMAL: "/icons/stars/1_star_single.svg",
  RARE: "/icons/stars/2_star_single.svg",
  S_RARE: "/icons/stars/3_star_single.svg",
  SS_RARE: "/icons/stars/4_star_single.svg",
  LEGEND: "/icons/stars/5_star_single.svg",
};

interface BigStatProps {
  value: number;
  label: string;
  href?: string;
  sublabel?: React.ReactNode;
}

function BigStat({ value, label, href, sublabel }: BigStatProps) {
  const inner = (
    <div className="flex flex-col">
      <span className="font-labor text-5xl md:text-6xl text-beige-active tabular-nums leading-none font-light transition-colors group-hover:text-beige-accent group-active:text-beige-accent">
        {value.toLocaleString()}
      </span>
      <span className="font-display text-xl text-beige-inactive mt-2 transition-colors group-hover:text-beige-active group-active:text-beige-active">
        {label}
      </span>
      {sublabel && (
        <span className="text-sm text-beige-dark mt-0.5 tabular-nums transition-colors group-hover:text-beige-inactive group-active:text-beige-inactive">
          {sublabel}
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group rounded-sm focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-4"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}

interface SmallStatProps {
  value: number;
  label: string;
  href?: string;
}

function SmallStat({ value, label, href }: SmallStatProps) {
  const inner = (
    <div className="flex items-baseline gap-x-2">
      <span className="font-labor text-2xl text-beige-text tabular-nums font-light transition-colors group-hover:text-beige-active group-active:text-beige-accent">
        {value.toLocaleString()}
      </span>
      <span className="text-base text-beige-inactive transition-colors group-hover:text-beige-text group-active:text-beige-active">
        {label}
      </span>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group rounded-sm focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-4"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}

interface BreakdownRowProps {
  label: string;
  items: Record<string, number>;
  iconMap?: Record<string, string>;
  hideLabel?: boolean;
}

function BreakdownRow({ label, items, iconMap, hideLabel }: BreakdownRowProps) {
  const entries = Object.entries(items).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return null;

  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className="mb-8">
      <h4 className="text-base text-beige-dark mb-4">{label}</h4>
      <div className="flex flex-col gap-y-3">
        {entries.map(([key, count]) => {
          const icon = iconMap?.[key.toUpperCase()] ?? iconMap?.[key];
          const percent = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={key}>
              <div className="flex items-center gap-x-2 mb-1">
                {icon && <Image src={icon} alt="" width={16} height={16} />}
                {!hideLabel && (
                  <span className="text-base text-beige-text capitalize">
                    {key.replace(/_/g, " ").toLowerCase()}
                  </span>
                )}
                <span className="text-base text-beige-active tabular-nums font-medium ml-auto">
                  {count}
                </span>
                <span className="text-sm text-beige-dark tabular-nums w-10 text-right">
                  {Math.round(percent)}%
                </span>
              </div>
              <div className="h-0.5 bg-beige/10">
                <div
                  className="h-0.5 bg-beige/40"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GroupHeading({
  children,
  icon,
}: {
  children: React.ReactNode;
  icon?: string | React.ReactNode;
}) {
  return (
    <h3 className="font-labor text-xl text-beige-active mb-6 font-medium flex items-center gap-x-3">
      {icon && typeof icon === "string" && (
        <Image src={icon} alt="" width={24} height={24} className="opacity-70" />
      )}
      {icon && typeof icon !== "string" && (
        <span className="text-beige-inactive opacity-70">{icon}</span>
      )}
      {children}
    </h3>
  );
}

export default function Statistics(): JSX.Element | null {
  const stats = statsData as any;

  if (!stats?.global) {
    return null;
  }

  const { global, community, s3, github, umami, daysSinceLaunch } = stats;

  return (
    <div className="bg-grey-dark border-y border-beige/50 py-16">
      <div className="container">
        <h2 className="font-display text-4xl md:text-5xl text-beige-active mb-12">
          Statistics
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-beige/10 mb-8">
          <BigStat
            value={global.costumes.total}
            label="Costumes"
            href="/characters"
            sublabel={
              <>
                {global.costumes.ex} <span className="text-rarity-4">EX</span>
              </>
            }
          />
          <BigStat
            value={global.weapons.total}
            label="Weapons"
            href="/weapons"
            sublabel={
              <>
                {global.weapons.ex} <span className="text-rarity-4">EX</span>
              </>
            }
          />
          <BigStat
            value={global.characters}
            label="Characters"
            href="/characters"
          />
          <BigStat
            value={global.companions.total}
            label="Companions"
            href="/database/companions"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 pb-8 border-b border-beige/10 mb-8">
          <div>
            <GroupHeading icon="/icons/characters.png">Costumes</GroupHeading>
            <BreakdownRow
              label="By attribute"
              items={global.costumes.byAttribute}
              iconMap={ATTRIBUTE_ICONS}
            />
            <BreakdownRow
              label="By weapon type"
              items={global.costumes.byWeaponType}
              iconMap={WEAPON_TYPE_ICONS}
            />
            <BreakdownRow
              label="By rarity"
              items={global.costumes.byRarity}
              iconMap={RARITY_ICONS}
              hideLabel
            />
          </div>

          <div>
            <GroupHeading icon="/icons/weapons/1h-sword.png">Weapons</GroupHeading>
            <BreakdownRow
              label="By attribute"
              items={global.weapons.byAttribute}
              iconMap={ATTRIBUTE_ICONS}
            />
            <BreakdownRow
              label="By type"
              items={global.weapons.byType}
              iconMap={WEAPON_TYPE_ICONS}
            />
            <div className="flex gap-x-6 text-base">
              <span className="text-beige-inactive">
                <span className="text-rarity-4">EX</span>{" "}
                <span className="text-beige-active tabular-nums">
                  {global.weapons.ex}
                </span>
              </span>
              <span className="text-beige-inactive">
                Subjugation{" "}
                <span className="text-beige-active tabular-nums">
                  {global.weapons.subjugation}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="pb-8 border-b border-beige/10 mb-8">
          <GroupHeading icon="/icons/stories.png">Stories</GroupHeading>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <SmallStat
              value={global.stories.mainQuestChapters}
              label="main quest chapters"
            />
            <SmallStat
              value={global.stories.characterStories}
              label="character stories"
            />
            <SmallStat value={global.stories.exStories} label="EX stories" />
            <SmallStat
              value={global.stories.hiddenStories}
              label="hidden stories"
            />
            <SmallStat value={global.stories.rodStories} label="rod stories" />
            <SmallStat
              value={global.stories.lostArchives}
              label="lost archives"
            />
            <SmallStat value={global.stories.remnants} label="remnants" />
            <SmallStat
              value={global.stories.weaponStories}
              label="weapon stories"
            />
            <SmallStat value={global.stories.cardStories} label="anecdotes" />
          </div>
        </div>

        <div className="pb-8 border-b border-beige/10 mb-8">
          <GroupHeading icon="/icons/abilities.png">Abilities & Skills</GroupHeading>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <SmallStat
              value={global.abilities.costume}
              label="costume abilities"
              href="/ability/costume"
            />
            <SmallStat
              value={global.abilities.weapon}
              label="weapon abilities"
              href="/ability/weapon"
            />
            <SmallStat
              value={global.abilities.companion}
              label="companion abilities"
            />
            <SmallStat value={global.skills.costume} label="costume skills" />
            <SmallStat value={global.skills.weapon} label="weapon skills" />
            <SmallStat
              value={global.skills.companion}
              label="companion skills"
            />
          </div>
        </div>

        <div className="pb-8 border-b border-beige/10 mb-8">
          <GroupHeading icon="/icons/gem.png">More</GroupHeading>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <SmallStat
              value={global.memoirs.total}
              label="memoirs"
              href="/database/memoirs"
            />
            <SmallStat
              value={global.emblems}
              label="emblems"
              href="/database/emblems"
            />
            <SmallStat
              value={global.debris.total}
              label="debris"
              href="/database/debris"
            />
            <SmallStat value={global.events} label="events" href="/events" />
          </div>
        </div>

        {community && (
          <div className="pb-8 border-b border-beige/10 mb-8">
            <GroupHeading icon="/icons/fancontent.png">Community</GroupHeading>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <SmallStat
                value={community.loadouts.total}
                label="loadouts"
                href="/loadouts"
              />
              <SmallStat
                value={community.tierlists.total}
                label="tier lists"
                href="/tierlists"
              />
              <SmallStat
                value={community.notifications}
                label="notices"
                href="/notices"
              />
            </div>
          </div>
        )}

        {(s3 || github) && (
          <div className="pb-8 border-b border-beige/10 mb-8">
            <GroupHeading icon={<RiGithubFill size={24} />}>Open Source</GroupHeading>
            <div className="flex flex-wrap gap-x-8 gap-y-3 mb-8">
              {github && (
                <>
                  <SmallStat
                    value={github.totalCommits}
                    label="commits"
                    href="https://github.com/NieR-Rein-Guide"
                  />
                  <SmallStat
                    value={github.contributorCount}
                    label="contributors"
                    href="https://github.com/NieR-Rein-Guide"
                  />
                  <SmallStat
                    value={github.repoCount}
                    label="repositories"
                    href="https://github.com/NieR-Rein-Guide"
                  />
                </>
              )}
              {s3 && (
                <div className="flex items-baseline gap-x-2">
                  <span className="font-labor text-2xl text-beige-text tabular-nums font-light">
                    {s3.totalSizeFormatted}
                  </span>
                  <span className="text-base text-beige-inactive">
                    storage across {s3.bucketCount} buckets
                  </span>
                </div>
              )}
            </div>

            {github?.contributors && github.contributors.length > 0 && (
              <div>
                <h4 className="text-base text-beige-dark mb-4">Top contributors</h4>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {github.contributors.slice(0, 12).map((contributor) => (
                    <a
                      key={contributor.login}
                      href={contributor.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-x-2 group rounded-sm focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2"
                    >
                      {contributor.avatar_url && (
                        <Image
                          src={contributor.avatar_url}
                          alt=""
                          width={24}
                          height={24}
                          className="rounded-full transition-opacity group-hover:opacity-80 group-active:opacity-60"
                        />
                      )}
                      <span className="text-base text-beige-text group-hover:text-beige-active group-active:text-beige-accent transition-colors">
                        {contributor.login}
                      </span>
                      <span className="text-sm text-beige-dark tabular-nums transition-colors group-hover:text-beige-inactive group-active:text-beige-text">
                        {contributor.contributions}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {umami && (
          <div className="pb-8 border-b border-beige/10 mb-8">
            <GroupHeading icon={<RiBarChartFill size={24} />}>Analytics</GroupHeading>
            <div className="flex flex-wrap gap-x-8 gap-y-3 mb-8">
              <SmallStat
                value={umami.pageviews}
                label="pageviews"
              />
              <SmallStat
                value={umami.visitors}
                label="visitors"
              />
              <SmallStat
                value={umami.visits}
                label="visits"
              />
              <div className="flex items-baseline gap-x-2">
                <span className="font-labor text-2xl text-beige-text tabular-nums font-light">
                  {umami.bounceRate}%
                </span>
                <span className="text-base text-beige-inactive">bounce rate</span>
              </div>
            </div>

            {umami.topPages && umami.topPages.length > 0 && (
              <div>
                <h4 className="text-base text-beige-dark mb-4">Most visited pages</h4>
                <div className="flex flex-col gap-y-3">
                  {(() => {
                    const maxViews = Math.max(...umami.topPages.map((p) => p.views));
                    return umami.topPages.slice(0, 8).map((page) => {
                      const percent = maxViews > 0 ? (page.views / maxViews) * 100 : 0;
                      return (
                        <Link
                          key={page.path}
                          href={page.path}
                          className="group flex items-center gap-x-4 rounded-sm focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2"
                        >
                          <span className="text-base text-beige-text group-hover:text-beige-active group-active:text-beige-accent transition-colors truncate max-w-md">
                            {page.path}
                          </span>
                          <div className="flex-1 flex justify-end">
                            <div className="w-40 h-0.5 bg-beige/10 relative">
                              <div
                                className="absolute right-0 top-0 h-0.5 bg-beige/40 transition-all duration-300 group-hover:bg-beige/60"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        </Link>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>
        )}

        {global.timeline?.firstRelease && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-base text-beige-dark pt-2">
            <span>
              Serving since{" "}
              <span className="text-beige-inactive">
                {new Date(global.timeline.firstRelease).toLocaleDateString(
                  "en-US",
                  { year: "numeric", month: "long", day: "numeric" },
                )}
              </span>
            </span>
            {daysSinceLaunch && (
              <span className="tabular-nums">
                {daysSinceLaunch.toLocaleString()} days
              </span>
            )}
            {global.timeline.latestRelease && (
              <span>
                Latest content{" "}
                {formatDistance(
                  new Date(global.timeline.latestRelease),
                  new Date(),
                  { addSuffix: true },
                )}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
