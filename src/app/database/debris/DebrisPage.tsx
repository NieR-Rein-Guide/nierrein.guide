"use client";

import type { JSX } from "react";
import { useRegionSWR } from "@hooks/useRegionSWR";
import LoadingState from "@components/LoadingState";
import ErrorState from "@components/ErrorState";
import Layout from "@components/Layout";
import MaterialTable from "@components/MaterialTable";
import { ExportCsv, ExportPdf } from "@material-table/exporters";
import DebrisThumbnail from "@components/DebrisThumbnail";
import Star from "@components/decorations/Star";
import type {
  character,
  costume,
  costume_ability,
  costume_ability_link,
  costume_skill,
  costume_skill_link,
  costume_stat,
  debris,
} from "@generated/prisma-dump/client";
import DatabaseNavbar from "@components/DatabaseNavbar";
import CostumeThumbnail from "@components/CostumeThumbnail";
import { CDN_URL } from "@config/constants";
import type { costumes_link } from "@generated/prisma-nrg/client";
import { AiOutlinePushpin } from "react-icons/ai";
import { usePanelStore } from "@store/panels";
import classNames from "classnames";
import { useState } from "react";
import { CharacterDiamond } from "@components/characters/CharacterRows";
import Checkbox from "@mui/material/Checkbox";
import { DEBRIS_RARITY, rarityLookup } from "@components/database/debris";

interface DebrisData {
  debris: (debris & {
    costume: (costume & {
      character: character;
    })[];
    character: character[];
  })[];
}


export default function DebrisPage(): JSX.Element {
  const { data, error, isLoading, mutate } = useRegionSWR<DebrisData>("/api/debris");

  const addCostumePanel = usePanelStore((state) => state.addCostume);
  const [filteredDebris, setFilteredDebris] = useState<DebrisData["debris"]>([]);

  if (isLoading) {
    return (
      <Layout className="overflow-x-auto">
        <section className="mx-auto p-6">
          <DatabaseNavbar />
          <LoadingState message="Loading debris..." />
        </section>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout className="overflow-x-auto">
        <section className="mx-auto p-6">
          <DatabaseNavbar />
          <ErrorState error={error} onRetry={() => mutate()} message="Failed to load debris." />
        </section>
      </Layout>
    );
  }

  const { debris } = data;
  const displayDebris = filteredDebris.length > 0 ? filteredDebris : debris;

  return (
    <Layout className="overflow-x-auto"><section className="mx-auto p-6">
        <DatabaseNavbar />
        <MaterialTable
          title={`${displayDebris.length} debris in the database.`}
          data={displayDebris}
          columns={[
            {
              field: "name",
              title: "Name",
              render: (thought) => (
                <div className="flex items-center gap-x-4 w-80">
                  <DebrisThumbnail {...thought} />
                  <span>{thought.name.split("Debris:")[1]}</span>
                </div>
              ),
            },
            {
              field: "description_long",
              title: "Description",
            },
            {
              field: "costume",
              title: "Costume or Character",
              render: (thought) => {
                return (
                  <div className="flex items-center gap-x-4 w-80">
                    {thought.costume.map((costume) => (
                      <div
                        className={classNames(
                          "group flex flex-col items-center gap-y-2 relative font-mono w-32",
                        )}
                        key={costume.costume_id}
                      >
                        <CostumeThumbnail
                          href={`/characters/${costume.character.slug}/${costume.slug}`}
                          src={`${CDN_URL}${costume.image_path_base}battle.png`}
                          alt={`${costume.title} thumbnail`}
                          rarity={costume.rarity}
                          weaponType={costume.weapon_type}
                          isDark={costume.is_ex_costume}
                        />
                        <p className="text-center text-sm mb-0 leading-none">
                          {costume.is_ex_costume && (
                            <span className="text-rarity-4">EX </span>
                          )}
                          {costume.character.name}
                        </p>
                        <span className="text-xs text-center text-beige line-clamp-1 leading-none transition-opacity ease-out-cubic group-hover:opacity-0 -mt-1">
                          {costume.title}
                        </span>
                        <button
                          onClick={() => addCostumePanel(costume.costume_id)}
                          className="absolute bottom-0 flex gap-x-1 rounded-full bg-brown px-2 py-1 transition hover:bg-brown/80 ease-out-cubic translate-y-3 opacity-0 group-hover:opacity-100 group-hover:translate-y-2 umami--click--pin-costume-button"
                        >
                          <AiOutlinePushpin />
                          <span className="text-xs">PIN</span>
                        </button>
                      </div>
                    ))}

                    {thought.character.map((character) => (
                      <CharacterDiamond
                        key={character.character_id}
                        character={character}
                        active={false}
                      />
                    ))}
                  </div>
                );
              },
              customFilterAndSearch: (term, thought) => {
                if (term.length === 0) return true;
                return thought.costume.some((costume) =>
                  `${costume.character.name.toLowerCase()} ${costume.title.toLowerCase()}`.includes(
                    term.toLowerCase(),
                  ),
                );
              },
            },
            {
              field: "rarity",
              title: "Rarity",
              lookup: rarityLookup,
              customFilterAndSearch: (term, thought) => {
                if (term.length === 0) return true;
                return term.includes(thought.rarity.toString());
              },
              render: (thought) => (
                <div className="w-8 h-8 mx-auto">
                  <Star rarity={DEBRIS_RARITY[thought.rarity]} />
                </div>
              ),
            },
            {
              field: "has_characters",
              title: "Is Exalt?",
              cellStyle: {
                textAlign: "center",
              },
              type: "boolean",
              render: (thought) => (
                <Checkbox checked={thought.character.length > 0} />
              ),
              customFilterAndSearch: (term, thought) => {
                if (term === "checked") {
                  return thought.character.length > 0;
                }

                return true;
              },
            },
          ]}
          options={{
            grouping: true,
            searchFieldAlignment: "right",
            filtering: true,
            pageSize: 25,
            pageSizeOptions: [25, 50, 100, 200, 500],
            exportMenu: [
              {
                label: "Export PDF",
                exportFunc: (cols, datas) =>
                  ExportPdf(cols, datas, "myPdfFileName"),
              },
              {
                label: "Export CSV",
                exportFunc: (cols, datas) =>
                  ExportCsv(cols, datas, "myCsvFileName"),
              },
            ],
            exportAllData: true,
          }}
        />
      </section>
    </Layout>
  );
}
