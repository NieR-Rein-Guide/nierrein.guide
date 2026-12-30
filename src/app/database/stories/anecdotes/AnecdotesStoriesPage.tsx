"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import type { card_story } from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Squares from "@components/decorations/Squares";
import StoriesLayout from "@components/Layout/StoriesLayout";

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
  const [prevInitialAnecdoteId, setPrevInitialAnecdoteId] = useState(
    initialAnecdoteId,
  );

  // Sync the selection when the URL changes (shared links, back/forward).
  if (prevInitialAnecdoteId !== initialAnecdoteId) {
    setPrevInitialAnecdoteId(initialAnecdoteId);
    setAnecdoteIndex(resolveAnecdoteId(initialAnecdoteId));
  }

  function handleAnecdoteChange(id: number) {
    setAnecdoteIndex(id);
    router.push(`/database/stories/anecdotes?anecdote=${id}`);
  }

  return (
    <Layout>
      <Meta
        title="Anecdotes stories - Database"
        description="Anecdotes stories"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <nav className="mb-16">
        <Link href="/database" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Return to Database</span>
        </Link>
      </nav>

      <StoriesLayout>
        <div className="relative">
          <div className="flex items-center gap-y-4 gap-x-4 bg-grey-dark border border-beige/50 p-4 mb-8">
            <FormControl className="flex-1">
              <InputLabel id="season-index">Anecdote</InputLabel>
              <Select
                labelId="season-index"
                value={anecdoteIndex}
                label="Type"
                onChange={(e) => {
                  handleAnecdoteChange(e.target.value);
                }}
              >
                {anecdotes.map((anecdote) => (
                  <MenuItem
                    className="flex items-center justify-between"
                    key={anecdote.id}
                    value={anecdote.id}
                  >
                    <span>{anecdote.name}</span>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <article className="relative bordered bg-grey-dark p-4 rounded-lg">
            <Squares />
            {anecdotes
              .filter((anecdote) => anecdote.id === anecdoteIndex)
              .map((anecdote) => (
                <div key={anecdote.id}>
                  {((anecdote.stories ?? []) as { story: string; image_path: string }[]).map(
                    ({ story, image_path }, index) => (
                    <div key={index} className="my-4">
                      <img
                        className="mb-4"
                        src={`${CDN_URL}${image_path}`}
                        alt={`Story ${index + 1} image`}
                        loading="lazy"
                      />
                      <p
                        className="whitespace-pre-wrap mb-4 pl-4"
                        dangerouslySetInnerHTML={{
                          __html: story,
                        }}
                      ></p>
                    </div>
                  ))}
                </div>
              ))}
          </article>
        </div>
      </StoriesLayout>
    </Layout>
  );
}
