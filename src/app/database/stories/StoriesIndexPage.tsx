"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import { StoriesNavbar } from "@components/stories/StoriesNavbar";

export default function StoriesIndexPage(): JSX.Element {
  return (
    <Layout>
      <Meta
        title="Stories - Database"
        description="Stories for costumes and weapons."
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <nav className="mb-16">
        <Link href="/database" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Return to Database</span>
        </Link>
      </nav>

      <section>
        <h2 className="overlap">Stories</h2>

        <div className="grid-cols-2">
          <StoriesNavbar />
        </div>
      </section>
    </Layout>
  );
}
