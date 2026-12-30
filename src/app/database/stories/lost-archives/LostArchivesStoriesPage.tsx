"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import type { lost_archive } from "@generated/prisma-dump/client";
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
  const [prevInitialArchiveId, setPrevInitialArchiveId] = useState(
    initialArchiveId,
  );

  // Sync the selection when the URL changes (shared links, back/forward).
  if (prevInitialArchiveId !== initialArchiveId) {
    setPrevInitialArchiveId(initialArchiveId);
    setLostArchiveIndex(resolveArchiveId(initialArchiveId));
  }

  function handleArchiveChange(id: number) {
    setLostArchiveIndex(id);
    router.push(`/database/stories/lost-archives?archive=${id}`);
  }

  return (
    <Layout>
      <Meta
        title="Lost Archives stories - Database"
        description="Lost archives stories"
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
              <InputLabel id="season-index">Lost Archive</InputLabel>
              <Select
                labelId="season-index"
                value={lostArchiveIndex}
                label="Type"
                onChange={(e) => {
                  handleArchiveChange(e.target.value);
                }}
              >
                {lostArchives.map((lostArchive) => (
                  <MenuItem
                    className="flex items-center justify-between"
                    key={lostArchive.id}
                    value={lostArchive.id}
                  >
                    <span>{lostArchive.name}</span>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <article className="relative bordered bg-grey-dark p-4 rounded-lg">
            <Squares />
            {lostArchives
              .filter((lostArchive) => lostArchive.id === lostArchiveIndex)
              .map((lostArchive) => (
                <div key={lostArchive.id}>
                  <img
                    className="mb-4"
                    src={`${CDN_URL}${lostArchive.image_path}`}
                    alt={`${lostArchive.name} image`}
                    loading="lazy"
                  />
                  <p
                    className="whitespace-pre-wrap mb-4 pl-4"
                    dangerouslySetInnerHTML={{
                      __html: lostArchive.story,
                    }}
                  ></p>
                </div>
              ))}
          </article>
        </div>
      </StoriesLayout>
    </Layout>
  );
}
