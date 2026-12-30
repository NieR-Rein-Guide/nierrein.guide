"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type { remnant } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";
import classNames from "classnames";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { StoryContent } from "@components/stories/StoryContent";

interface Props {
  remnants: remnant[];
  initialRemnantId?: number | null;
}

export default function RemnantsStoriesPage({
  remnants,
  initialRemnantId,
}: Props): JSX.Element {
  const router = useRouter();

  const resolveRemnantId = (id: number | null | undefined): number =>
    remnants.some((remnant) => remnant.id === id)
      ? (id as number)
      : remnants[0].id;

  const [remnantIndex, setRemnantIndex] = useState(() =>
    resolveRemnantId(initialRemnantId),
  );
  const [prevInitialRemnantId, setPrevInitialRemnantId] =
    useState(initialRemnantId);

  if (prevInitialRemnantId !== initialRemnantId) {
    setPrevInitialRemnantId(initialRemnantId);
    setRemnantIndex(resolveRemnantId(initialRemnantId));
  }

  function handleRemnantChange(id: number) {
    setRemnantIndex(id);
    router.push(`/database/stories/remnants?remnant=${id}`);
  }

  const currentRemnant = remnants.find((r) => r.id === remnantIndex);
  const currentStories = currentRemnant?.story
    ? [
        {
          story: currentRemnant.story,
          image_path: currentRemnant.image_path ?? "",
        },
      ]
    : [];

  return (
    <Layout>
      <Meta
        title="Remnants stories - Database"
        description="Remnants stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <div>
          <div
            className="entity-grid"
            role="tablist"
            aria-label="Select a remnant"
          >
            {remnants.map((remnant) => (
              <button
                key={remnant.id}
                role="tab"
                aria-selected={remnant.id === remnantIndex}
                className={classNames(
                  "entity-grid__item",
                  remnant.id === remnantIndex && "entity-grid__item--active",
                )}
                onClick={() => handleRemnantChange(remnant.id)}
              >
                {remnant.image_path && (
                  <img
                    className="entity-grid__image"
                    src={`${CDN_URL}${remnant.image_path}`}
                    alt=""
                    loading="lazy"
                  />
                )}
                <span className="entity-grid__name">
                  {remnant.name ?? "Untitled"}
                </span>
              </button>
            ))}
          </div>

          {currentRemnant && (
            <article className="relative bordered bg-grey-dark p-6 md:p-10">
              {currentStories.length > 0 ? (
                <StoryContent
                  stories={currentStories}
                  title={currentRemnant.name ?? "Untitled"}
                  subtitle="Remnant"
                />
              ) : (
                <div className="story-reader">
                  <h2 className="story-reader__title">
                    {currentRemnant.name ?? "Untitled"}
                  </h2>
                  <p className="story-reader__subtitle">Remnant</p>
                  <p
                    className="story-segment__text"
                    style={{ textAlign: "center", color: "#94918b" }}
                  >
                    No story yet for this remnant.
                  </p>
                </div>
              )}
            </article>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
