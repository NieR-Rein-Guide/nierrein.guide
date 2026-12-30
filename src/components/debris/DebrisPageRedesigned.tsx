"use client";

import { useCallback, useMemo, type JSX } from "react";
import { useRegionSWR } from "@hooks/useRegionSWR";
import LoadingState from "@components/LoadingState";
import ErrorState from "@components/ErrorState";
import Layout from "@components/Layout";
import { useSettingsStore } from "@store/settings";
import { useDebrisFilters } from "@store/debris-filters";
import DebrisToolbar from "@components/debris/DebrisToolbar";
import DebrisThumbnail from "@components/DebrisThumbnail";
import CostumeThumbnail from "@components/CostumeThumbnail";
import MaterialTable from "@components/MaterialTable";
import VirtualGrid from "@components/VirtualGrid";
import Star from "@components/decorations/Star";
import { CDN_URL } from "@config/constants";
import { DEBRIS_RARITY } from "@components/database/debris";
import { CharacterDiamond } from "@components/characters/CharacterRows";
import classNames from "classnames";
import type { ViewType } from "@components/characters/ViewSelector";
import type {
  character,
  costume,
  debris,
} from "@generated/prisma-dump/client";

interface DebrisData {
  debris: (debris & {
    costume: (costume & {
      character: character;
    })[];
    character: character[];
  })[];
}

type DebrisItem = DebrisData["debris"][number];

function filterDebris(
  debrisList: DebrisItem[],
  {
    rarities,
    characters,
    isExalt,
  }: {
    rarities: string[];
    characters: character[];
    isExalt: boolean;
  },
): DebrisItem[] {
  let filtered = debrisList;

  if (rarities.length > 0) {
    filtered = filtered.filter((d) => d.rarity && rarities.includes(d.rarity));
  }

  if (characters.length > 0) {
    const characterIds = characters.map((c) => c.character_id);
    filtered = filtered.filter(
      (d) =>
        d.character.some((c) => characterIds.includes(c.character_id)) ||
        d.costume.some((c) => characterIds.includes(c.character?.character_id)),
    );
  }

  if (isExalt) {
    filtered = filtered.filter((d) => d.character.length > 0);
  }

  return filtered;
}

export default function DebrisPageRedesigned(): JSX.Element {
  const { data, error, isLoading, mutate } = useRegionSWR<DebrisData>("/api/debris");

  const databaseDisplayType = useSettingsStore((s) => s.databaseDisplayType);
  const setDatabaseDisplayType = useSettingsStore((s) => s.setDatabaseDisplayType);
  const rarities = useDebrisFilters((s) => s.rarities);
  const characters = useDebrisFilters((s) => s.characters);
  const isExalt = useDebrisFilters((s) => s.isExalt);

  const debrisList = data?.debris ?? [];

  const allCharacters = useMemo(() => {
    const charMap = new Map<number, character>();
    debrisList.forEach((d) => {
      d.character.forEach((c) => charMap.set(c.character_id, c));
      d.costume.forEach((c) => {
        if (c.character) charMap.set(c.character.character_id, c.character);
      });
    });
    return Array.from(charMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [debrisList]);

  const filteredDebris = useMemo(
    () => filterDebris(debrisList, { rarities, characters, isExalt }),
    [debrisList, rarities, characters, isExalt],
  );

  function handleViewChange(value: ViewType) {
    setDatabaseDisplayType(value);
  }

  if (isLoading) {
    return (
      <Layout hasContainer={false}>
        <LoadingState message="Loading debris..." />
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout hasContainer={false}>
        <ErrorState error={error} onRetry={() => mutate()} message="Failed to load debris." />
      </Layout>
    );
  }

  const displayType = databaseDisplayType as ViewType;

  return (
    <Layout hasContainer={false}>
      <div className={displayType === "table" ? "w-full px-2 md:px-4 lg:px-8 py-8" : "container py-8"}>
        <DebrisToolbar
          characters={allCharacters}
          resultCount={filteredDebris.length}
          totalCount={debrisList.length}
          viewType={displayType}
          onViewChange={handleViewChange}
        />

        {displayType === "table" && (
          <DebrisTable debris={filteredDebris} />
        )}

        {["grid", "compact"].includes(displayType) && (
          <DebrisGrid
            debris={filteredDebris}
            isSmall={displayType === "compact"}
          />
        )}
      </div>
    </Layout>
  );
}

function DebrisTable({ debris }: { debris: DebrisItem[] }): JSX.Element {
  const columns = useMemo(
    () => [
      {
        field: "name",
        title: "Name",
        type: "string" as const,
        filterPlaceholder: "Search name...",
        render: (item: DebrisItem) => (
          <div className="flex items-center gap-x-4 w-80">
            <DebrisThumbnail {...item} sizeClasses="h-16 w-16" />
            <span className="text-sm font-mono text-beige">
              {item.name.split("Debris:")[1]?.trim() ?? item.name}
            </span>
          </div>
        ),
        customFilterAndSearch: (term, item: DebrisItem) => {
          if (term.length === 0) return true;
          return item.name.toLowerCase().includes(term.toLowerCase());
        },
      },
      {
        field: "rarity",
        title: "Rarity",
        render: (item: DebrisItem) => (
          <div className="w-8 h-8 mx-auto">
            {item.rarity ? (
              <Star rarity={DEBRIS_RARITY[item.rarity as keyof typeof DEBRIS_RARITY]} />
            ) : (
              <span className="text-beige-inactive">—</span>
            )}
          </div>
        ),
      },
      {
        field: "description_long",
        title: "Description",
        render: (item: DebrisItem) => (
          <p className="text-sm text-beige-inactive line-clamp-2 max-w-md">
            {item.description_long}
          </p>
        ),
      },
      {
        field: "costume",
        title: "Linked",
        filtering: false,
        render: (item: DebrisItem) => (
          <div className="flex items-center gap-x-2 flex-wrap">
            {item.costume.map((costume) => (
              <CostumeThumbnail
                key={costume.costume_id}
                href={`/characters/${costume.character.slug}/${costume.slug}`}
                src={`${CDN_URL}${costume.image_path_base}battle.png`}
                alt={`${costume.title} thumbnail`}
                rarity={costume.rarity}
                weaponType={costume.weapon_type}
                isDark={costume.is_ex_costume}
                sizeClasses="h-20 w-20"
              />
            ))}
            {item.character.map((character) => (
              <CharacterDiamond
                key={character.character_id}
                character={character}
                active={false}
              />
            ))}
            {item.costume.length === 0 && item.character.length === 0 && (
              <span className="text-beige-inactive text-sm">—</span>
            )}
          </div>
        ),
      },
      {
        field: "has_characters",
        title: "Exalt",
        cellStyle: { textAlign: "center" as const },
        render: (item: DebrisItem) =>
          item.character.length > 0 ? (
            <span
              className="inline-block w-3 h-3 rotate-45 bg-beige-active border border-beige-active mx-auto"
              aria-label="Exalt"
            />
          ) : (
            <span className="text-beige-inactive">—</span>
          ),
      },
    ],
    [],
  );

  return (
    <MaterialTable
      title={`${debris.length} debris in the database.`}
      data={debris}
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

function DebrisGrid({
  debris,
  isSmall = false,
}: {
  debris: DebrisItem[];
  isSmall?: boolean;
}): JSX.Element {
  const renderItem = useCallback((item: DebrisItem) => {
    const displayName = item.name?.split("Debris:")[1]?.trim() ?? item.name ?? "";
    const linkedCount = item.costume.length + item.character.length;

    if (isSmall) {
      return (
        <div className="group flex flex-col items-center gap-y-2 relative">
          <DebrisThumbnail {...item} sizeClasses="h-20 w-20" />
          <span className="text-center text-xs text-beige line-clamp-2 leading-tight">
            {displayName}
          </span>
        </div>
      );
    }

    return (
      <div className="bg-grey-dark border border-beige/20 p-5 flex flex-col gap-y-4">
        <div className="flex gap-x-4">
          <DebrisThumbnail {...item} sizeClasses="h-20 w-20 shrink-0" />
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-start justify-between gap-x-2">
              <span className="text-base font-mono text-beige-active leading-tight">
                {displayName}
              </span>
              {item.rarity && (
                <div className="w-5 h-5 shrink-0 mt-0.5">
                  <Star rarity={DEBRIS_RARITY[item.rarity as keyof typeof DEBRIS_RARITY]} />
                </div>
              )}
            </div>
            {item.description_long && (
              <p className="text-sm text-beige-inactive leading-relaxed line-clamp-3 mt-2">
                {item.description_long}
              </p>
            )}
          </div>
        </div>

        {linkedCount > 0 && (
          <div className="flex items-center gap-x-3 pt-3 border-t border-beige/10">
            <span className="text-xs text-beige-inactive font-labor shrink-0">
              Linked
            </span>
            <div className="flex items-center gap-x-2 flex-wrap">
              {item.costume.map((costume) => (
                <CostumeThumbnail
                  key={costume.costume_id}
                  href={`/characters/${costume.character.slug}/${costume.slug}`}
                  src={`${CDN_URL}${costume.image_path_base}battle.png`}
                  alt={`${costume.title} thumbnail`}
                  rarity={costume.rarity}
                  weaponType={costume.weapon_type}
                  isDark={costume.is_ex_costume}
                  sizeClasses="h-14 w-14"
                />
              ))}
              {item.character.map((character) => (
                <CharacterDiamond
                  key={character.character_id}
                  character={character}
                  active={false}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }, [isSmall]);

  if (isSmall) {
    return (
      <VirtualGrid
        items={debris}
        renderItem={renderItem}
        getItemKey={(item) => item.debris_id}
        isSmall={isSmall}
        estimateRowHeight={130}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {debris.map((item) => (
        <div key={item.debris_id}>
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
}
