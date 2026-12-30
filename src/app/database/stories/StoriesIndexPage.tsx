"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";

const SECTIONS = [
  {
    title: "Main story",
    description:
      "The complete narrative across all arcs — follow the girl's journey through the Cage and beyond.",
    href: "/database/stories/main",
  },
  {
    title: "Characters",
    description:
      "Personal story chapters for each character, revealing their pasts and motivations.",
    href: "/database/stories/characters",
  },
  {
    title: "EX characters",
    description:
      "Additional story chapters for EX variants of characters, expanding their narratives.",
    href: "/database/stories/ex-characters",
  },
  {
    title: "Recollections of Dusk",
    description:
      "Stories from the Recollections of Dusk event, set in a world of perpetual twilight.",
    href: "/database/stories/rod-characters",
  },
  {
    title: "Events",
    description: "Story content from limited-time events and collaborations.",
    href: "/database/stories/events",
  },
  {
    title: "Anecdotes",
    description:
      "Short character anecdotes and side stories unlocked through gameplay.",
    href: "/database/stories/anecdotes",
  },
  {
    title: "Hidden stories",
    description:
      "Secret story chapters hidden within character narratives, unlocked by specific conditions.",
    href: "/database/stories/hidden-stories",
  },
  {
    title: "Lost archives",
    description: "Recovered story fragments from lost and forgotten records.",
    href: "/database/stories/lost-archives",
  },
  {
    title: "Remnants",
    description:
      "Echoes of stories past — remnants of narratives that persist across cycles.",
    href: "/database/stories/remnants",
  },
  {
    title: "Costumes",
    description: "Story content tied to character costumes and outfits.",
    href: "/database/stories/costumes",
  },
  {
    title: "Weapons",
    description: "Stories and lore attached to weapons and their wielders.",
    href: "/database/stories/weapons",
  },
  {
    title: "Companions",
    description: "Story content for companion characters and their bonds.",
    href: "/database/stories/companions",
  },
  {
    title: "Memoirs",
    description:
      "Collected memoirs and personal records from across the world.",
    href: "/database/stories/memoirs",
  },
];

export default function StoriesIndexPage(): JSX.Element {
  return (
    <Layout>
      <Meta
        title="Stories - Database"
        description="Stories for costumes and weapons."
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <section className="mb-12">
        <h2 className="overlap">Stories</h2>
      </section>

      <div className="story-index-grid">
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="story-index-card"
          >
            <h3 className="story-index-card__title">{section.title}</h3>
            <p className="story-index-card__description">
              {section.description}
            </p>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
