"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type { card_story } from "@generated/prisma-dump/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import classNames from "classnames";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { StoryContent } from "@components/stories/StoryContent";

interface Props {
  anecdotes: card_story[];
  initialAnecdoteId?: number | null;
}

export default function AnecdotesStoriesPage({
  anecdotes,
  initialAnecdoteId,
}: Props): JSX.Element {
  const router = useRouter();

  const resolveAnecdoteId = (id: number | null | undefined): number =>
    anecdotes.some((anecdote) => anecdote.id === id)
      ? (id as number)
      : anecdotes[0].id;

  const [anecdoteIndex, setAnecdoteIndex] = useState(() =>
    resolveAnecdoteId(initialAnecdoteId),
  );
  const [prevInitialAnecdoteId, setPrevInitialAnecdoteId] =
    useState(initialAnecdoteId);

  // Sync the selection when the URL changes (shared links, back/forward).
  if (prevInitialAnecdoteId !== initialAnecdoteId) {
    setPrevInitialAnecdoteId(initialAnecdoteId);
    setAnecdoteIndex(resolveAnecdoteId(initialAnecdoteId));
  }

  function handleAnecdoteChange(id: number) {
    setAnecdoteIndex(id);
    router.push(`/database/stories/anecdotes?anecdote=${id}`);
  }

  const currentAnecdote = anecdotes.find((a) => a.id === anecdoteIndex);
  const currentStories = (currentAnecdote?.stories ?? []) as {
    story: string;
    image_path: string;
  }[];

  return (
    <Layout>
      <Meta
        title="Anecdotes stories - Database"
        description="Anecdotes stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <div>
          <div
            className="entity-grid"
            role="tablist"
            aria-label="Select an anecdote"
          >
            {anecdotes.map((anecdote) => (
              <button
                key={anecdote.id}
                role="tab"
                aria-selected={anecdote.id === anecdoteIndex}
                className={classNames(
                  "entity-grid__item",
                  anecdote.id === anecdoteIndex && "entity-grid__item--active",
                )}
                onClick={() => handleAnecdoteChange(anecdote.id)}
              >
                <span className="entity-grid__name">{anecdote.name}</span>
              </button>
            ))}
          </div>

          {currentAnecdote && currentStories.length > 0 && (
            <article className="relative bordered bg-grey-dark p-6 md:p-10 anecdotes-story">
              <StoryContent
                stories={currentStories}
                title={currentAnecdote.name}
                subtitle="Anecdote"
              />
            </article>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
