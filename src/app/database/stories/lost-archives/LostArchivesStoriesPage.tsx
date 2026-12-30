"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type { lost_archive } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";
import classNames from "classnames";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { StoryContent } from "@components/stories/StoryContent";

interface Props {
  lostArchives: lost_archive[];
  initialArchiveId?: number | null;
}

export default function LostArchivesStoriesPage({
  lostArchives,
  initialArchiveId,
}: Props): JSX.Element {
  const router = useRouter();

  const resolveArchiveId = (id: number | null | undefined): number =>
    lostArchives.some((lostArchive) => lostArchive.id === id)
      ? (id as number)
      : lostArchives[0].id;

  const [lostArchiveIndex, setLostArchiveIndex] = useState(() =>
    resolveArchiveId(initialArchiveId),
  );
  const [prevInitialArchiveId, setPrevInitialArchiveId] =
    useState(initialArchiveId);

  if (prevInitialArchiveId !== initialArchiveId) {
    setPrevInitialArchiveId(initialArchiveId);
    setLostArchiveIndex(resolveArchiveId(initialArchiveId));
  }

  function handleArchiveChange(id: number) {
    setLostArchiveIndex(id);
    router.push(`/database/stories/lost-archives?archive=${id}`);
  }

  const currentArchive = lostArchives.find((a) => a.id === lostArchiveIndex);
  const currentStories = currentArchive
    ? [
        {
          story: currentArchive.story ?? "",
          image_path: currentArchive.image_path ?? "",
        },
      ]
    : [];

  return (
    <Layout>
      <Meta
        title="Lost Archives stories - Database"
        description="Lost archives stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <div>
          <div
            className="entity-grid"
            role="tablist"
            aria-label="Select an archive"
          >
            {lostArchives.map((archive) => (
              <button
                key={archive.id}
                role="tab"
                aria-selected={archive.id === lostArchiveIndex}
                className={classNames(
                  "entity-grid__item",
                  archive.id === lostArchiveIndex &&
                    "entity-grid__item--active",
                )}
                onClick={() => handleArchiveChange(archive.id)}
              >
                {archive.image_path && (
                  <img
                    className="entity-grid__image"
                    src={`${CDN_URL}${archive.image_path}`}
                    alt=""
                    loading="lazy"
                  />
                )}
                <span className="entity-grid__name">
                  {archive.name ?? "Untitled"}
                </span>
              </button>
            ))}
          </div>

          {currentArchive && (
            <article className="relative bordered bg-grey-dark p-6 md:p-10">
              <StoryContent
                stories={currentStories}
                title={currentArchive.name ?? "Untitled"}
                subtitle="Lost archive"
              />
            </article>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
