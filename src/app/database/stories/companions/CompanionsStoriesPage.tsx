"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import { useState } from "react";
import type { companion } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import CompanionThumbnail from "@components/CompanionThumbnail";
import StoriesLayout from "@components/Layout/StoriesLayout";

interface DatabaseStoriesCompanionsProps {
  companions: companion[];
}

export default function CompanionsStoriesPage({
  companions,
}: DatabaseStoriesCompanionsProps): JSX.Element {
  const [search, setSearch] = useState("");

  const filteredCompanions = companions.filter((companion) =>
    companion.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Layout>
      <Meta
        title="Companions Stories - Database"
        description="Companions stories."
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <input
          type="text"
          className="entity-search"
          placeholder="Search companions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex flex-col gap-6">
          {filteredCompanions.map((companion) => (
            <article
              key={companion.companion_id}
              className="story-card relative bordered bg-grey-dark p-6 md:p-8"
            >
              {companion.image_path_base && (
                <img
                  className="story-card__bg"
                  src={`${CDN_URL}${companion.image_path_base}full.png`}
                  alt=""
                  loading="lazy"
                  aria-hidden="true"
                />
              )}
              <div className="story-card__content flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0 mx-auto md:mx-0">
                  <CompanionThumbnail companion={companion} small />
                </div>
                <div className="story-reader" style={{ maxWidth: "none" }}>
                  <h3
                    className="story-reader__title"
                    style={{
                      textAlign: "left",
                      fontSize: "1.5rem",
                      marginBottom: "1rem",
                    }}
                  >
                    {companion.name}
                  </h3>
                  <div
                    className="story-segment__text"
                    dangerouslySetInnerHTML={{
                      __html: companion.story.replaceAll("\\n", "<br>"),
                    }}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
