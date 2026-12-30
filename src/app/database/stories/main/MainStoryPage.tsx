"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type {
  main_quest_chapter,
  main_quest_route,
  main_quest_season,
} from "@generated/prisma-dump/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import classNames from "classnames";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import StoriesLayout from "@components/Layout/StoriesLayout";
import { StoryContent } from "@components/stories/StoryContent";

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
      { scroll: false },
    );
    setTimeout(() => {
      const article = document.querySelector(
        "article.bordered",
      ) as HTMLElement | null;
      if (article) {
        const headerOffset = 80;
        const top =
          article.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top, behavior: "instant" });
      }
    }, 100);
  }

  const currentSeason = main_quest_season[seasonIndex];
  const currentRoute = currentSeason.main_quest_route[routeIndex];
  const currentChapter = currentRoute?.main_quest_chapter[chapterIndex];
  const chapters = currentRoute?.main_quest_chapter ?? [];

  const seasonName = currentSeason?.season_name ?? "Unknown Arc";
  const routeName = currentRoute?.route_name ?? "";
  const chapterTitle = currentChapter?.chapter_title ?? "Untitled";

  // Build subtitle parts, filtering out empty values
  const subtitleParts = [seasonName, routeName].filter(Boolean);
  const subtitle = subtitleParts.join(", ");

  // Flatten all chapters across seasons/routes for prev/next navigation
  const allChapters: {
    season: number;
    route: number;
    chapter: number;
    title: string;
    seasonName: string;
  }[] = [];
  main_quest_season.forEach((season, sIdx) => {
    season.main_quest_route.forEach((route, rIdx) => {
      route.main_quest_chapter.forEach((chapter, cIdx) => {
        allChapters.push({
          season: sIdx,
          route: rIdx,
          chapter: cIdx,
          title: chapter.chapter_title ?? "Untitled",
          seasonName: season.season_name ?? "Unknown Arc",
        });
      });
    });
  });

  const currentGlobalIndex = allChapters.findIndex(
    (c) =>
      c.season === seasonIndex &&
      c.route === routeIndex &&
      c.chapter === chapterIndex,
  );
  const prevChapter =
    currentGlobalIndex > 0 ? allChapters[currentGlobalIndex - 1] : null;
  const nextChapter =
    currentGlobalIndex < allChapters.length - 1
      ? allChapters[currentGlobalIndex + 1]
      : null;

  function handlePrevious() {
    if (prevChapter) {
      navigate(prevChapter.season, prevChapter.route, prevChapter.chapter);
    }
  }

  function handleNext() {
    if (nextChapter) {
      navigate(nextChapter.season, nextChapter.route, nextChapter.chapter);
    }
  }

  const currentStories = (currentChapter?.stories ?? []) as {
    story: string;
    image_path: string;
  }[];

  return (
    <Layout>
      <Meta
        title="Main story - Database"
        description="Main story"
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <div>
          {/* Arc pills */}
          <div className="arc-pills" role="tablist" aria-label="Story arcs">
            {main_quest_season.map((season, index) => (
              <button
                key={season.season_id}
                role="tab"
                aria-selected={index === seasonIndex}
                className={classNames(
                  "arc-pill",
                  index === seasonIndex && "arc-pill--active",
                )}
                onClick={() => navigate(index, 0, 0)}
              >
                {season.season_name ?? `Arc ${index + 1}`}
              </button>
            ))}
          </div>

          {/* Route tabs */}
          {currentSeason.main_quest_route.length > 1 && (
            <div className="route-tabs" role="tablist" aria-label="Routes">
              {currentSeason.main_quest_route.map((route, index) => (
                <button
                  key={route.route_id}
                  role="tab"
                  aria-selected={index === routeIndex}
                  className={classNames(
                    "route-tab",
                    index === routeIndex && "route-tab--active",
                  )}
                  onClick={() => navigate(seasonIndex, index, 0)}
                >
                  {route.route_name ?? `Route ${index + 1}`}
                </button>
              ))}
            </div>
          )}

          {/* Chapter grid */}
          {chapters.length > 1 && (
            <div className="mb-8">
              <p className="chapter-grid__label">
                Chapters{routeName ? ` in ${routeName}` : ""}
              </p>
              <div
                className="chapter-grid"
                role="tablist"
                aria-label="Chapters"
              >
                {chapters.map((chapter, index) => (
                  <button
                    key={`${chapter.chapter_id}-${chapter.chapter_text_asset_id}`}
                    role="tab"
                    aria-selected={index === chapterIndex}
                    aria-label={`Chapter ${index + 1}: ${chapter.chapter_title ?? "Untitled"}`}
                    title={chapter.chapter_title ?? "Untitled"}
                    className={classNames(
                      "chapter-grid__item",
                      index === chapterIndex && "chapter-grid__item--active",
                      index < chapterIndex && "chapter-grid__item--read",
                    )}
                    onClick={() => navigate(seasonIndex, routeIndex, index)}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reading content */}
          {currentChapter && (
            <article className="relative bordered bg-grey-dark p-6 md:p-10 mb-8">
              <StoryContent
                stories={currentStories}
                title={chapterTitle}
                subtitle={subtitle}
              />
            </article>
          )}

          {/* Chapter navigation */}
          <nav className="chapter-nav" aria-label="Chapter navigation">
            <button
              className="chapter-nav__button"
              disabled={!prevChapter}
              onClick={handlePrevious}
            >
              <span className="chapter-nav__direction">
                <FiArrowLeft size={14} />
                Previous
              </span>
              {prevChapter && (
                <span className="chapter-nav__name">{prevChapter.title}</span>
              )}
            </button>

            <span className="chapter-nav__progress">
              <strong>{currentGlobalIndex + 1}</strong>
              &nbsp;of&nbsp;
              {allChapters.length}
            </span>

            <button
              className="chapter-nav__button chapter-nav__button--next"
              disabled={!nextChapter}
              onClick={handleNext}
            >
              <span className="chapter-nav__direction">
                Next
                <FiArrowRight size={14} />
              </span>
              {nextChapter && (
                <span className="chapter-nav__name">{nextChapter.title}</span>
              )}
            </button>
          </nav>
        </div>
      </StoriesLayout>
    </Layout>
  );
}
