"use client";

import type { JSX } from "react";
import Meta from "@components/Meta";
import Layout from "@components/Layout";
import Link from "next/link";
import SVG from "react-inlinesvg";
import { TierlistContent, type TierListProps } from "@components/tierlist/TierlistContent";

export default function TierList({
  tierlist,
  items,
  characters,
}: TierListProps): JSX.Element {
  return (
    <Layout>
      <Meta
        title={`${tierlist.title} - Tier List`}
        description="A community created tier list."
        cover={
          tierlist.type === "costumes"
            ? "https://nierrein.guide/tools/tierlist-costumes.jpg"
            : "https://nierrein.guide/tools/tierlist-weapons.jpg"
        }
      />

      <nav className="mb-16">
        <Link href="/tierlists/community" passHref={true} className="btn">
          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Go back to tierlists</span>
        </Link>
      </nav>

      <section className="pt-8">
        <TierlistContent
          tierlist={tierlist}
          items={items}
          characters={characters}
        />
      </section>
    </Layout>
  );
}
