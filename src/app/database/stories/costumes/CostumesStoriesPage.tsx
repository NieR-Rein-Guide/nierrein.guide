"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import { useState } from "react";
import type { character, costume } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import CostumeThumbnail from "@components/CostumeThumbnail";
import RARITY from "@utils/rarity";
import StoriesLayout from "@components/Layout/StoriesLayout";

interface DatabaseStoriesCostumesProps {
  costumes: (costume & {
    character: character;
  })[];
}

export default function CostumesStoriesPage({
  costumes,
}: DatabaseStoriesCostumesProps): JSX.Element {
  const [search, setSearch] = useState("");

  const filteredCostumes = costumes.filter(
    (costume) =>
      costume.title.toLowerCase().includes(search.toLowerCase()) ||
      costume.character.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Layout>
      <Meta
        title="Stories - Database"
        description="Costumes stories."
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <input
          type="text"
          className="entity-search"
          placeholder="Search costumes or characters..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex flex-col gap-6">
          {filteredCostumes.map((costume) => (
            <article
              key={costume.costume_id}
              className="story-card relative bordered bg-grey-dark p-6 md:p-8"
            >
              {costume.image_path_base && (
                <img
                  className="story-card__bg"
                  src={`${CDN_URL}${costume.image_path_base}battle.png`}
                  alt=""
                  loading="lazy"
                  aria-hidden="true"
                />
              )}
              <div className="story-card__content flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0 mx-auto md:mx-0">
                  <CostumeThumbnail
                    href={`/characters/${costume.character.slug}/${costume.slug}`}
                    src={`${CDN_URL}${costume.image_path_base}battle.png`}
                    alt={`${costume.title} thumbnail`}
                    rarity={RARITY[costume.rarity]}
                  />
                </div>
                <div className="story-reader" style={{ maxWidth: "none" }}>
                  <h3
                    className="story-reader__title"
                    style={{
                      textAlign: "left",
                      fontSize: "1.5rem",
                      marginBottom: "0.25rem",
                    }}
                  >
                    {costume.title}
                  </h3>
                  <p
                    className="story-reader__subtitle"
                    style={{ textAlign: "left", marginBottom: "1rem" }}
                  >
                    {costume.character.name}
                  </p>
                  <div
                    className="story-segment__text"
                    dangerouslySetInnerHTML={{
                      __html: costume.description.replaceAll("\\n", "<br>"),
                    }}
                  />
                </div>
              </div>
            </article>
          ))}

          {filteredCostumes.length === 0 && (
            <div className="bg-grey-dark text-beige w-full border border-beige-inactive/50 p-8 text-center">
              <img
                className="inline-block"
                src="/decorations/fio-confused.png"
                alt="Fio confused"
              />
              <p className="mt-4">Sorry, no costumes found.</p>
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => setSearch("")}
                  className="btn"
                >
                  Clear search
                </button>
              </div>
            </div>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
