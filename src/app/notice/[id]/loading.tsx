"use client";

import type { JSX } from "react";
import SVG from "react-inlinesvg";
import Layout from "@components/Layout";
import Link from "next/link";

export default function Loading(): JSX.Element {
  return (
    <Layout>
      <nav className="mb-8">
        <Link href="/notices" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Go back to all notices</span>
        </Link>
      </nav>

      <p>Loading...</p>
    </Layout>
  );
}
