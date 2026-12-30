"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import { useState } from "react";
import type { memoir, memoir_series } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import MemoirThumbnail from "@components/MemoirThumbnail";
import StoriesLayout from "@components/Layout/StoriesLayout";
import classNames from "classnames";

interface DatabaseStoriesMemoirsProps {
  memoirs: (memoir & {
    memoir_series: memoir_series;
  })[];
  memoirsSeries: memoir_series[];
}

export default function MemoirsStoriesPage({
  memoirs,
  memoirsSeries,
}: DatabaseStoriesMemoirsProps): JSX.Element {
  const [serieId, setSerieId] = useState<number | string>("all");

  const filteredMemoirs =
    serieId === "all"
      ? memoirs
      : memoirs.filter(
          (memoir) => memoir.memoir_series.memoir_series_id === serieId,
        );

  return (
    <Layout>
      <Meta
        title="Memoirs Stories - Database"
        description="Memoirs stories."
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <div
          className="arc-pills mb-8"
          role="tablist"
          aria-label="Memoir series"
        >
          <button
            role="tab"
            aria-selected={serieId === "all"}
            className={classNames(
              "arc-pill",
              serieId === "all" && "arc-pill--active",
            )}
            onClick={() => setSerieId("all")}
          >
            All
          </button>
          {memoirsSeries.map((series) => (
            <button
              key={series.memoir_series_id}
              role="tab"
              aria-selected={serieId === series.memoir_series_id}
              className={classNames(
                "arc-pill",
                serieId === series.memoir_series_id && "arc-pill--active",
              )}
              onClick={() => setSerieId(series.memoir_series_id)}
            >
              {series.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-6">
          {filteredMemoirs.map((memoir) => (
            <article
              key={memoir.memoir_id}
              className="story-card relative bordered bg-grey-dark p-6 md:p-8"
            >
              {memoir.image_path_base && (
                <img
                  className="story-card__bg"
                  src={`${CDN_URL}${memoir.image_path_base}full.png`}
                  alt=""
                  loading="lazy"
                  aria-hidden="true"
                />
              )}
              <div className="story-card__content flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0 mx-auto md:mx-0">
                  <MemoirThumbnail {...memoir} />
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
                    {memoir.name}
                  </h3>
                  <p
                    className="story-reader__subtitle"
                    style={{ textAlign: "left", marginBottom: "1rem" }}
                  >
                    {memoir.memoir_series.name}
                  </p>
                  <div
                    className="story-segment__text"
                    dangerouslySetInnerHTML={{
                      __html: memoir.story.replaceAll("\\n", "<br>"),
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
