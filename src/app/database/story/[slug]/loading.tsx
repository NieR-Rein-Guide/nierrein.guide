"use client";

import type { JSX } from "react";
import SVG from "react-inlinesvg";
import Layout from "@components/Layout";
import Link from "next/link";

// Fallback UI shown while an on-demand story page is being generated,
// matching the previous `router.isFallback` render in the Pages Router.
export default function Loading(): JSX.Element {
  return (
    <Layout>
      <nav className="mb-8">
        <Link href="/database/stories" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Go back to all Stories</span>
        </Link>
      </nav>

      <p>Loading...</p>
    </Layout>
  );
}
