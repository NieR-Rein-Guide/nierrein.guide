"use client";

import type { JSX } from "react";
import SVG from "react-inlinesvg";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Corners from "@components/decorations/Corners";
import Link from "next/link";
import { Story } from "@models/types";
import { marked } from "marked";

interface StoryProps {
  story: Story;
}

export default function StoryPage({ story }: StoryProps): JSX.Element {
  return (
    <Layout>
      <Meta
        title={`${story.attributes.title} - story`}
        description={`Read this story to learn more about : ${story.attributes.title}`}
        cover={
          story?.attributes.cover?.data.attributes?.formats.medium?.url
            ? story?.attributes.cover?.data.attributes.formats?.medium?.url
            : "https://nierrein.guide/cover-story.jpg"
        }
      />

      <nav className="mb-8">
        <Link href="/database/stories" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Go back to all Stories</span>
        </Link>
      </nav>

      <div className="grid grid-cols-1 items-center mb-8">
        <h2 className="text-5xl md:text-7xl text-beige">
          {story.attributes.title}
        </h2>
      </div>

      <article className="relative p-4 py-8 md:p-8 bg-grey-lighter border border-current/40">
        <Corners />

        <div
          className="wysiwyg"
          dangerouslySetInnerHTML={{
            __html: marked(story.attributes.content ?? "## No content"),
          }}
        ></div>
      </article>
    </Layout>
  );
}
