"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import type {
  main_quest_chapter,
  main_quest_route,
  main_quest_season,
} from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Squares from "@components/decorations/Squares";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import StoriesLayout from "@components/Layout/StoriesLayout";

interface Props {
  main_quest_season: (main_quest_season & {
    main_quest_route: (main_quest_route & {
      main_quest_chapter: main_quest_chapter[];
    })[];
  })[];
  initialSeasonIndex?: number | null;
  initialRouteIndex?: number | null;
  initialChapterIndex?: number | null;
}

export default function MainStoryPage({
  main_quest_season,
  initialSeasonIndex,
  initialRouteIndex,
  initialChapterIndex,
}: Props): JSX.Element {
  const router = useRouter();

  const resolveIndices = (
    season: number | null | undefined,
    route: number | null | undefined,
    chapter: number | null | undefined,
  ) => {
    const s =
      typeof season === "number" &&
      season >= 0 &&
      season < main_quest_season.length
        ? season
        : 0;
    const routes = main_quest_season[s].main_quest_route;
    const r =
      typeof route === "number" && route >= 0 && route < routes.length
        ? route
        : 0;
    const chapters = routes[r]?.main_quest_chapter ?? [];
    const c =
      typeof chapter === "number" && chapter >= 0 && chapter < chapters.length
        ? chapter
        : 0;
    return { season: s, route: r, chapter: c };
  };

  const [indices, setIndices] = useState(() =>
    resolveIndices(initialSeasonIndex, initialRouteIndex, initialChapterIndex),
  );
  const {
    season: seasonIndex,
    route: routeIndex,
    chapter: chapterIndex,
  } = indices;
  const [prevInitial, setPrevInitial] = useState({
    season: initialSeasonIndex,
    route: initialRouteIndex,
    chapter: initialChapterIndex,
  });

  // Sync the selection when the URL changes (shared links, back/forward).
  if (
    prevInitial.season !== initialSeasonIndex ||
    prevInitial.route !== initialRouteIndex ||
    prevInitial.chapter !== initialChapterIndex
  ) {
    setPrevInitial({
      season: initialSeasonIndex,
      route: initialRouteIndex,
      chapter: initialChapterIndex,
    });
    setIndices(
      resolveIndices(
        initialSeasonIndex,
        initialRouteIndex,
        initialChapterIndex,
      ),
    );
  }

  function navigate(season: number, route: number, chapter: number) {
    setIndices({ season, route, chapter });
    router.push(
      `/database/stories/main?season=${season}&route=${route}&chapter=${chapter}`,
    );
  }

  const hasNextSeason = main_quest_season.length > seasonIndex + 1;
  const hasNextRoute =
    main_quest_season[seasonIndex].main_quest_route.length > routeIndex + 1;
  const hasNextChapter =
    main_quest_season[seasonIndex].main_quest_route[routeIndex]
      .main_quest_chapter.length >
    chapterIndex + 1;

  const hasPreviousSeason = !!main_quest_season[seasonIndex - 1];
  const hasPreviousRoute =
    !!main_quest_season[seasonIndex].main_quest_route[routeIndex - 1];
  const hasPreviousChapter =
    !!main_quest_season[seasonIndex].main_quest_route[routeIndex]
      .main_quest_chapter[chapterIndex - 1];

  function handlePrevious() {
    if (hasPreviousChapter) {
      navigate(seasonIndex, routeIndex, chapterIndex - 1);
      return;
    }

    if (hasPreviousSeason) {
      navigate(seasonIndex - 1, 0, 0);
      return;
    }
  }

  function handleNext() {
    if (hasNextChapter) {
      navigate(seasonIndex, routeIndex, chapterIndex + 1);
      return;
    }

    if (hasNextRoute) {
      navigate(seasonIndex, routeIndex + 1, 0);
      return;
    }

    if (hasNextSeason) {
      navigate(seasonIndex + 1, routeIndex + 1, 0);
      return;
    }
  }

  return (
    <Layout>
      <Meta
        title="Main story - Database"
        description="Main story"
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
              <InputLabel id="season-index">Arc</InputLabel>
              <Select
                labelId="season-index"
                value={seasonIndex}
                label="Type"
                onChange={(e) => {
                  navigate(Number(e.target.value), 0, 0);
                }}
              >
                {main_quest_season.map((season, index) => (
                  <MenuItem key={season.season_id} value={index}>
                    {season.season_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl className="flex-1">
              <InputLabel id="season-index">Route</InputLabel>
              <Select
                disabled={
                  main_quest_season[seasonIndex].main_quest_route.length === 0
                }
                labelId="season-index"
                value={routeIndex}
                label="Type"
                onChange={(e) => {
                  navigate(seasonIndex, Number(e.target.value), 0);
                }}
              >
                {main_quest_season[seasonIndex].main_quest_route.map(
                  (route, index) => (
                    <MenuItem key={route.route_id} value={index}>
                      {route.route_name}
                    </MenuItem>
                  )
                )}
              </Select>
            </FormControl>
            <FormControl className="flex-1">
              <InputLabel id="season-index">Chapter</InputLabel>
              <Select
                labelId="season-index"
                value={chapterIndex}
                label="Type"
                onChange={(e) =>
                  navigate(seasonIndex, routeIndex, Number(e.target.value))
                }
              >
                {main_quest_season[seasonIndex].main_quest_route[
                  routeIndex
                ].main_quest_chapter.map((chapter, index) => (
                  <MenuItem key={chapter.chapter_id} value={index}>
                    {chapter.chapter_title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
          <article>
            {main_quest_season
              .filter((season, index) => index === seasonIndex)
              .map((season) => (
                <div key={season.season_id}>
                  {season.main_quest_route
                    .filter((route, index) => index === routeIndex)
                    .map((route) => (
                      <div key={route.route_id}>
                        {route.main_quest_chapter
                          .filter((route, index) => index === chapterIndex)
                          .map((chapter) => (
                            <div
                              className="relative bordered bg-grey-dark p-4 rounded-lg"
                              key={chapter.chapter_id}
                            >
                              <div className="rounded-lg bg-grey-lighter p-4 mb-4">
                                <h2 className="text-5xl">
                                  {season.season_name} - {chapter.chapter_title}
                                </h2>
                              </div>

                              {((chapter.stories ?? []) as { story: string; image_path: string }[]).map(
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
                                )
                              )}

                              <Squares />
                            </div>
                          ))}
                      </div>
                    ))}
                </div>
              ))}
          </article>
          <nav className="sticky bottom-0 bg-grey-lighter rounded-t-xl flex border-t border-beige justify-between mt-4 w-full left-0 right-0 p-4 z-10">
            <Button
              disabled={
                !hasPreviousSeason && !hasPreviousRoute && !hasPreviousChapter
              }
              color="primary"
              variant="outlined"
              onClick={handlePrevious}
              startIcon={<FiArrowLeft />}
            >
              Previous
            </Button>

            <Button
              color="primary"
              variant="outlined"
              onClick={handleNext}
              endIcon={<FiArrowRight />}
            >
              Next
            </Button>
          </nav>
        </div>
      </StoriesLayout>
    </Layout>
  );
}
