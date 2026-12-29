"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import Link from "next/link";
import SVG from "react-inlinesvg";
import Image from "next/legacy/image";

interface AssetsFolderPageProps {
  files: string[];
  folder: string;
}

export default function AssetsFolderPage({
  files,
  folder,
}: AssetsFolderPageProps): JSX.Element {
  return (
    <Layout>
      <Meta
        title={`${folder} - Database`}
        description={`${folder} assets`}
        cover="https://nierrein.guide/cover-assets.jpg"
      />

      <nav className="mb-16">
        <Link href="/database/assets" passHref={true} className="btn">

          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Return to Assets</span>

        </Link>
      </nav>

      <section>
        <h2 className="overlap">Assets {folder}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-12 gap-8 lg:gap-20">
          {files.map((file) => (
            <div className="h-40 w-auto relative" key={file}>
              <Image
                layout="fill"
                objectFit="contain"
                objectPosition="center"
                src={`/ui/${folder}/${file}`}
                alt={`${file}`}
              />
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
