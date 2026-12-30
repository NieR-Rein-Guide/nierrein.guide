"use client";

import { useCallback, useMemo, useState, type JSX } from "react";
import { useRegionSWR } from "@hooks/useRegionSWR";
import LoadingState from "@components/LoadingState";
import ErrorState from "@components/ErrorState";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import { useSettingsStore } from "@store/settings";
import { useCompanionsFilters } from "@store/companions-filters";
import CompanionsToolbar from "@components/companions/CompanionsToolbar";
import CompanionThumbnail from "@components/CompanionThumbnail";
import MaterialTable from "@components/MaterialTable";
import VirtualGrid from "@components/VirtualGrid";
import Element from "@components/Element";
import Skill from "@components/Skill";
import Ability from "@components/Ability";
import type { ViewType } from "@components/characters/ViewSelector";
import type {
  companion,
  companion_ability,
  companion_ability_link,
  companion_skill,
  companion_skill_link,
  companion_stat,
} from "@generated/prisma-dump/client";

interface CompanionsData {
  companions: (companion & {
    companion_ability_link: (companion_ability_link & {
      companion_ability: companion_ability;
    })[];
    companion_skill_link: (companion_skill_link & {
      companion_skill: companion_skill;
    })[];
    companion_stat: companion_stat[];
  })[];
  abilitiesLookup: Record<string, string>;
  skillsLookup: Record<string, string>;
}

type CompanionItem = CompanionsData["companions"][number];

function filterCompanions(
  companions: CompanionItem[],
  { attributes }: { attributes: string[] },
): CompanionItem[] {
  let filtered = companions;

  if (attributes.length > 0) {
    filtered = filtered.filter((c) => c.attribute && attributes.includes(c.attribute));
  }

  return filtered;
}

export default function CompanionsPageRedesigned(): JSX.Element {
  const { data, error, isLoading, mutate } = useRegionSWR<CompanionsData>("/api/companions");

  const setDatabaseDisplayType = useSettingsStore((s) => s.setDatabaseDisplayType);
  const attributes = useCompanionsFilters((s) => s.attributes);

  const [displayType, setDisplayType] = useState<ViewType>("grid");

  const companions = data?.companions ?? [];

  const filteredCompanions = useMemo(
    () => filterCompanions(companions, { attributes }),
    [companions, attributes],
  );

  function handleViewChange(value: ViewType) {
    setDisplayType(value);
    setDatabaseDisplayType(value);
  }

  if (isLoading) {
    return (
      <Layout hasContainer={false}>
        <LoadingState message="Loading companions..." />
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout hasContainer={false}>
        <ErrorState error={error} onRetry={() => mutate()} message="Failed to load companions." />
      </Layout>
    );
  }

  return (
    <Layout hasContainer={false}>
      <Meta
        title="Companions - Database"
        description="List of companions."
        cover="https://nierrein.guide/database/companions.jpg"
      />
      <div className={displayType === "table" ? "w-full px-2 md:px-4 lg:px-8 py-8" : "container py-8"}>
        <CompanionsToolbar
          resultCount={filteredCompanions.length}
          totalCount={companions.length}
          viewType={displayType}
          onViewChange={handleViewChange}
        />

        {displayType === "table" && (
          <CompanionsTable companions={filteredCompanions} />
        )}

        {["grid", "compact"].includes(displayType) && (
          <CompanionsGrid
            companions={filteredCompanions}
            isSmall={displayType === "compact"}
          />
        )}
      </div>
    </Layout>
  );
}

function CompanionsTable({ companions }: { companions: CompanionItem[] }): JSX.Element {
  const columns = useMemo(
    () => [
      {
        field: "name",
        title: "Name",
        type: "string" as const,
        filterPlaceholder: "Search name...",
        render: (companion: CompanionItem) => (
          <div className="flex items-center gap-x-4 w-80">
            <CompanionThumbnail companion={companion} small />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-mono text-beige line-clamp-1">
                {companion.name?.split(":")[1]?.trim() ?? companion.name}
              </span>
            </div>
          </div>
        ),
        customFilterAndSearch: (term, companion: CompanionItem) => {
          if (term.length === 0) return true;
          return companion.name.toLowerCase().includes(term.toLowerCase());
        },
      },
      {
        field: "attribute",
        title: "Attribute",
        cellStyle: { textAlign: "center" as const },
        render: (companion: CompanionItem) =>
          companion.attribute ? (
            <Element type={companion.attribute} size={32} />
          ) : (
            <span className="text-beige-inactive">—</span>
          ),
      },
      {
        field: "companion_skill_link[0].companion_skill.name",
        title: "Skill",
        render: (companion: CompanionItem) => {
          const skill = companion.companion_skill_link?.[0]?.companion_skill;
          if (!skill) return <span className="text-beige-inactive">—</span>;
          return (
            <div className="flex flex-col items-center gap-y-1">
              <span className="text-sm text-beige">{skill.name}</span>
              <span className="text-xs text-beige-inactive">
                {skill.cooldown_time / 30}s cooldown
              </span>
            </div>
          );
        },
      },
      {
        field: "companion_ability_link[0].companion_ability.name",
        title: "Ability",
        render: (companion: CompanionItem) => {
          const ability = companion.companion_ability_link?.[0]?.companion_ability;
          if (!ability) return <span className="text-beige-inactive">—</span>;
          return (
            <span className="text-sm text-beige line-clamp-2 max-w-xs">
              {ability.name}
            </span>
          );
        },
      },
    ],
    [],
  );

  const detailPanel = useCallback(
    ({ rowData: companion }: { rowData: CompanionItem }) => {
      const skill = companion.companion_skill_link?.[0]?.companion_skill;
      const ability = companion.companion_ability_link?.[0]?.companion_ability;

      return (
        <section className="p-4">
          <div className="bg-grey-dark border border-beige/20 p-6">
            <div className="flex justify-center mb-4">
              <CompanionThumbnail companion={companion} />
            </div>
            <span className="text-xl font-mono block text-center mb-6 text-beige-active">
              {companion.name?.split(":")[1]?.trim() ?? companion.name}
            </span>
            {skill && (
              <Skill
                name={skill.name}
                description={skill.description}
                imagePathBase={skill.image_path}
                level={15}
              />
            )}
            {ability && (
              <Ability
                name={ability.name}
                description={ability.description}
                imagePathBase={ability.image_path_base}
                level={15}
                maxLevel={15}
              />
            )}
          </div>
        </section>
      );
    },
    [],
  );

  return (
    <MaterialTable
      title={`${companions.length} companions in the database.`}
      data={companions}
      columns={columns}
      detailPanel={detailPanel}
      options={{
        search: false,
        actionsColumnIndex: -1,
        searchFieldAlignment: "right",
        filtering: true,
        pageSize: 25,
        pageSizeOptions: [25, 50, 100, 200, 500],
      }}
      onRowClick={(event, rowData, action) => action?.toggleDetailPanel()}
    />
  );
}

function CompanionsGrid({
  companions,
  isSmall = false,
}: {
  companions: CompanionItem[];
  isSmall?: boolean;
}): JSX.Element {
  const renderItem = useCallback((companion: CompanionItem) => {
    const displayName = companion.name?.split(":")[1]?.trim() ?? companion.name ?? "";
    const skill = companion.companion_skill_link?.[0]?.companion_skill;
    const ability = companion.companion_ability_link?.[0]?.companion_ability;

    if (isSmall) {
      return (
        <div className="group flex flex-col items-center gap-y-2 relative">
          <CompanionThumbnail companion={companion} small />
          <span className="text-center text-xs text-beige line-clamp-2 leading-tight">
            {displayName}
          </span>
        </div>
      );
    }

    return (
      <div className="bg-grey-dark border border-beige/20 p-6">
        <div className="flex justify-center mb-4">
          <CompanionThumbnail companion={companion} />
        </div>
        <span className="text-xl font-mono block text-center mb-6 text-beige-active">
          {displayName}
        </span>
        {skill && (
          <Skill
            name={skill.name}
            description={skill.description}
            imagePathBase={skill.image_path}
            level={15}
          />
        )}
        {ability && (
          <Ability
            name={ability.name}
            description={ability.description}
            imagePathBase={ability.image_path_base}
            level={15}
            maxLevel={15}
          />
        )}
      </div>
    );
  }, [isSmall]);

  if (isSmall) {
    return (
      <VirtualGrid
        items={companions}
        renderItem={renderItem}
        getItemKey={(companion) => companion.companion_id}
        isSmall={isSmall}
        estimateRowHeight={130}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {companions.map((companion) => (
        <div key={companion.companion_id}>
          {renderItem(companion)}
        </div>
      ))}
    </div>
  );
}
