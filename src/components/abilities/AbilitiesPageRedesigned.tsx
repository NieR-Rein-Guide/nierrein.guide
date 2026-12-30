"use client";

import { useCallback, useMemo, type JSX } from "react";
import { FiChevronDown } from "react-icons/fi";
import { useRegionSWR } from "@hooks/useRegionSWR";
import LoadingState from "@components/LoadingState";
import ErrorState from "@components/ErrorState";
import Layout from "@components/Layout";
import { useSettingsStore } from "@store/settings";
import { useAbilitiesFilters } from "@store/abilities-filters";
import AbilitiesToolbar from "@components/abilities/AbilitiesToolbar";
import MaterialTable from "@components/MaterialTable";
import VirtualGrid from "@components/VirtualGrid";
import WeaponThumbnail from "@components/WeaponThumbnail";
import CostumeThumbnail from "@components/CostumeThumbnail";
import { CDN_URL } from "@config/constants";
import RARITY from "@utils/rarity";
import slug from "slugg";
import Link from "next/link";
import SVG from "react-inlinesvg";
import * as Popover from "@radix-ui/react-popover";
import { abilitiesBehaviorsTypes } from "@utils/behaviorTypes";
import classNames from "classnames";
import type { ViewType } from "@components/characters/ViewSelector";
import type {
  character,
  costume,
  costume_ability,
  costume_ability_link,
  weapon,
  weapon_ability,
  weapon_ability_link,
} from "@generated/prisma-dump/client";

interface AbilitiesData {
  weaponAbilities: (weapon_ability & {
    links: (weapon_ability_link & {
      weapon: weapon;
    })[];
  })[];
  costumeAbilities: (costume_ability & {
    links: (costume_ability_link & {
      costume: costume & {
        character: character;
      };
    })[];
  })[];
}

type AbilityItem = {
  ability_id: number;
  name: string;
  description: string;
  image_path_base: string;
  behaviour_types: string[];
  source: "weapons" | "costumes";
  links: any[];
  href: string;
};

function AbilityIcon({
  imagePathBase,
  size = "h-12 w-12",
  imgSize = "h-6 w-6",
}: {
  imagePathBase: string;
  size?: string;
  imgSize?: string;
}): JSX.Element {
  return (
    <div className={classNames("relative shrink-0", size)}>
      <SVG
        src="/decorations/frame-ability.svg"
        className="absolute inset-0 w-full h-full"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <img
          className={classNames("object-contain", imgSize)}
          alt=""
          src={`${CDN_URL}${imagePathBase}standard.png`}
        />
      </div>
    </div>
  );
}

function filterAbilities(
  abilities: AbilityItem[],
  { behaviorTypes, source }: { behaviorTypes: string[]; source: string },
): AbilityItem[] {
  let filtered = abilities;

  if (source !== "all") {
    filtered = filtered.filter((a) => a.source === source);
  }

  if (behaviorTypes.length > 0) {
    filtered = filtered.filter((a) =>
      behaviorTypes.some((type) => a.behaviour_types.includes(type)),
    );
  }

  return filtered;
}

export default function AbilitiesPageRedesigned(): JSX.Element {
  const { data, error, isLoading, mutate } = useRegionSWR<AbilitiesData>("/api/abilities");

  const databaseDisplayType = useSettingsStore((s) => s.databaseDisplayType);
  const setDatabaseDisplayType = useSettingsStore((s) => s.setDatabaseDisplayType);
  const behaviorTypes = useAbilitiesFilters((s) => s.behaviorTypes);
  const source = useAbilitiesFilters((s) => s.source);

  const allAbilities = useMemo<AbilityItem[]>(() => {
    if (!data) return [];
    const { weaponAbilities, costumeAbilities } = data;

    const weaponItems: AbilityItem[] = weaponAbilities.map((ability) => ({
      ability_id: ability.ability_id,
      name: ability.name,
      description: ability.description,
      image_path_base: ability.image_path_base,
      behaviour_types: ability.behaviour_types,
      source: "weapons" as const,
      links: ability.links,
      href: `/ability/weapon/${slug(ability.name)}-${slug(ability.ability_id)}`,
    }));

    const costumeItems: AbilityItem[] = costumeAbilities.map((ability) => ({
      ability_id: ability.ability_id,
      name: ability.name,
      description: ability.description,
      image_path_base: ability.image_path_base,
      behaviour_types: ability.behaviour_types,
      source: "costumes" as const,
      links: ability.links,
      href: `/ability/costume/${slug(ability.name)}-${ability.ability_id}`,
    }));

    return [...weaponItems, ...costumeItems];
  }, [data]);

  const filteredAbilities = useMemo(
    () => filterAbilities(allAbilities, { behaviorTypes, source }),
    [allAbilities, behaviorTypes, source],
  );

  function handleViewChange(value: ViewType) {
    setDatabaseDisplayType(value);
  }

  if (isLoading) {
    return (
      <Layout hasContainer={false}>
        <LoadingState message="Loading abilities..." />
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout hasContainer={false}>
        <ErrorState error={error} onRetry={() => mutate()} message="Failed to load abilities." />
      </Layout>
    );
  }

  const displayType = databaseDisplayType as ViewType;

  return (
    <Layout hasContainer={false}>
      <div className={displayType === "table" ? "w-full px-2 md:px-4 lg:px-8 py-8" : "container py-8"}>
        <AbilitiesToolbar
          resultCount={filteredAbilities.length}
          totalCount={allAbilities.length}
          viewType={displayType}
          onViewChange={handleViewChange}
        />

        {displayType === "table" && (
          <AbilitiesTable abilities={filteredAbilities} />
        )}

        {["grid", "compact"].includes(displayType) && (
          <AbilitiesGrid
            abilities={filteredAbilities}
            isSmall={displayType === "compact"}
          />
        )}
      </div>
    </Layout>
  );
}

function AbilitiesTable({ abilities }: { abilities: AbilityItem[] }): JSX.Element {
  const columns = useMemo(
    () => [
      {
        field: "name",
        title: "Name",
        type: "string" as const,
        filterPlaceholder: "Search name...",
        render: (ability: AbilityItem) => (
          <div className="flex items-center gap-x-4 w-80 relative bg-white/5 rounded-lg hover:bg-white/20 focus-within:bg-white/20 transition p-2">
            <AbilityIcon imagePathBase={ability.image_path_base} />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-mono text-beige line-clamp-1">
                {ability.name}
              </span>
              <span className="text-xs text-beige-inactive">
                {ability.source === "weapons" ? "Weapon" : "Costume"}
              </span>
              <span className="text-xs text-beige-inactive line-clamp-2 mt-1">
                {ability.description}
              </span>
            </div>
            <Link
              href={ability.href}
              passHref
              className="absolute inset-0 z-10"
            >
              <span className="sr-only">See more about {ability.name}</span>
            </Link>
          </div>
        ),
        customFilterAndSearch: (term, ability: AbilityItem) => {
          if (term.length === 0) return true;
          return ability.name.toLowerCase().includes(term.toLowerCase());
        },
      },
      {
        field: "behaviour_types",
        title: "Type",
        render: (ability: AbilityItem) => (
          <div className="flex gap-x-2">
            {ability.behaviour_types.map((type) => (
              <span
                key={type}
                className="text-xs px-2 py-1 border border-beige/30 text-beige-inactive font-labor"
              >
                {abilitiesBehaviorsTypes[type]?.label ?? type}
              </span>
            ))}
          </div>
        ),
      },
      {
        field: "links",
        title: "Used by",
        filtering: false,
        render: (ability: AbilityItem) => (
          <UsedByPopover ability={ability} />
        ),
      },
    ],
    [],
  );

  return (
    <MaterialTable
      title={`${abilities.length} abilities in the database.`}
      data={abilities}
      columns={columns}
      options={{
        search: false,
        actionsColumnIndex: -1,
        searchFieldAlignment: "right",
        filtering: true,
        pageSize: 25,
        pageSizeOptions: [25, 50, 100, 200, 500],
      }}
    />
  );
}

function UsedByPopover({ ability }: { ability: AbilityItem }): JSX.Element {
  const count = ability.links.length;

  if (count === 0) {
    return <span className="text-beige-inactive text-sm">—</span>;
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button className="flex items-center gap-x-2 px-3 py-1.5 text-sm font-labor cursor-pointer bg-grey-dark border border-beige/20 text-beige-inactive hover:border-beige/50 hover:text-beige transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-beige-active whitespace-nowrap">
          {count} {ability.source === "weapons" ? "weapons" : "costumes"}
          <FiChevronDown size={16} className="text-beige shrink-0" aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          align="start"
          className="z-50 bg-grey-dark border border-beige/30 p-4 shadow-2xl max-h-[60vh] overflow-y-auto w-[min(90vw,480px)]"
        >
          <p className="text-sm font-mono text-beige-active mb-3">
            Used by {count} {ability.source === "weapons" ? "weapons" : "costumes"}
          </p>
          <div className="flex flex-col gap-y-2">
            {ability.source === "weapons"
              ? ability.links.map((link: any) => (
                  <Link
                    key={link.weapon?.slug}
                    href={`/weapons/${link.weapon?.slug}`}
                    className="flex items-center gap-x-3 p-2 hover:bg-beige/5 transition-colors duration-150"
                  >
                    <WeaponThumbnail
                      type={link.weapon?.weapon_type}
                      element={link.weapon?.attribute}
                      rarity={link.weapon?.rarity}
                      image_path={link.weapon?.image_path}
                      isDark={link.weapon?.is_ex_weapon}
                    />
                    <span className="text-sm text-beige">{link.weapon?.name}</span>
                  </Link>
                ))
              : ability.links.map((link: any) => (
                  <Link
                    key={link.costume?.slug}
                    href={`/characters/${link.costume?.character?.slug}/${link.costume?.slug}`}
                    className="flex items-center gap-x-3 p-2 hover:bg-beige/5 transition-colors duration-150"
                  >
                    <CostumeThumbnail
                      src={`${CDN_URL}${link.costume?.image_path_base}battle.png`}
                      alt={`${link.costume?.title} thumbnail`}
                      rarity={RARITY[link.costume?.rarity]}
                      weaponType={link.costume?.weapon_type}
                    />
                    <span className="text-sm text-beige">{link.costume?.title}</span>
                  </Link>
                ))}
          </div>
          <Popover.Arrow className="fill-beige/30" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function AbilitiesGrid({
  abilities,
  isSmall = false,
}: {
  abilities: AbilityItem[];
  isSmall?: boolean;
}): JSX.Element {
  const renderItem = useCallback((ability: AbilityItem) => {
    if (isSmall) {
      return (
        <Link
          href={ability.href}
          className="group flex flex-col items-center gap-y-2 relative"
        >
          <AbilityIcon imagePathBase={ability.image_path_base} />
          <span className="text-center text-xs text-beige line-clamp-2 leading-tight">
            {ability.name}
          </span>
        </Link>
      );
    }

    return (
      <div className="group relative flex flex-col items-center gap-y-3 pt-12 px-4 pb-4 bg-grey-dark border border-beige/20 hover:border-beige/50 transition-colors duration-150 h-72 w-full">
        <Link href={ability.href} className="absolute inset-0 z-10">
          <span className="sr-only">See more about {ability.name}</span>
        </Link>
        <div className="absolute top-3 right-3 z-20 flex gap-x-1">
          {ability.behaviour_types.map((type) => (
            <span
              key={type}
              className="text-xxs px-1.5 py-0.5 border border-beige/30 text-beige-inactive font-labor bg-grey-dark"
            >
              {abilitiesBehaviorsTypes[type]?.label ?? type}
            </span>
          ))}
        </div>
        <AbilityIcon imagePathBase={ability.image_path_base} size="h-16 w-16" imgSize="h-8 w-8" />
        <div className="flex flex-col items-center gap-y-1 flex-1 min-h-0 w-full">
          <span className="text-sm font-mono text-beige-active text-center line-clamp-2 min-h-10 flex items-center justify-center overflow-hidden w-full">
            {ability.name}
          </span>
          <p className="text-xs text-beige-inactive font-labor text-center line-clamp-3 leading-relaxed w-full">
            {ability.description}
          </p>
        </div>
        <div className="relative z-20 mt-auto">
          <UsedByPopover ability={ability} />
        </div>
      </div>
    );
  }, [isSmall]);

  return (
    <VirtualGrid
      items={abilities}
      renderItem={renderItem}
      getItemKey={(ability) => `${ability.source}-${ability.ability_id}`}
      isSmall={isSmall}
      estimateRowHeight={isSmall ? 120 : 310}
      stretchItems={!isSmall}
    />
  );
}
