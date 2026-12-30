"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import { useState } from "react";
import type {
  weapon,
  weapon_story,
  weapon_story_link,
} from "@generated/prisma-dump/client";
import { CDN_URL } from "@config/constants";
import RARITY from "@utils/rarity";
import WeaponThumbnail from "@components/WeaponThumbnail";
import StoriesLayout from "@components/Layout/StoriesLayout";

interface DatabaseStoriesWeaponsProps {
  weapons: (weapon & {
    weapon_story_link: (weapon_story_link & {
      weapon_story: weapon_story;
    })[];
  })[];
}

export default function WeaponsStoriesPage({
  weapons,
}: DatabaseStoriesWeaponsProps): JSX.Element {
  const [search, setSearch] = useState("");

  const filteredWeapons = weapons.filter((weapon) =>
    weapon.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Layout>
      <Meta
        title="Weapons - Database"
        description="Weapons stories."
        cover="https://nierrein.guide/cover-stories.jpg"
      />

      <StoriesLayout>
        <input
          type="text"
          className="entity-search"
          placeholder="Search weapons..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex flex-col gap-6">
          {filteredWeapons.map((weapon) => (
            <article
              key={weapon.weapon_id}
              className="story-card relative bordered bg-grey-dark p-6 md:p-8"
            >
              {weapon.image_path && (
                <img
                  className="story-card__bg"
                  src={`${CDN_URL}${weapon.image_path}full.png`}
                  alt=""
                  loading="lazy"
                  aria-hidden="true"
                />
              )}
              <div className="story-card__content flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0 mx-auto md:mx-0">
                  <WeaponThumbnail
                    href={`/weapons/${weapon.slug}`}
                    image_path={weapon.image_path}
                    alt={`${weapon.name} thumbnail`}
                    rarity={RARITY[weapon.rarity]}
                    type={weapon.weapon_type}
                    isDark={weapon.is_ex_weapon}
                    element={weapon.attribute}
                  />
                </div>
                <div className="story-reader" style={{ maxWidth: "none" }}>
                  <h3
                    className="story-reader__title"
                    style={{
                      textAlign: "left",
                      fontSize: "1.5rem",
                      marginBottom: "1rem",
                    }}
                  >
                    {weapon.name}
                  </h3>
                  {weapon.weapon_story_link.map((story) => (
                    <div
                      key={story.weapon_story_id}
                      className="story-segment__text"
                      dangerouslySetInnerHTML={{
                        __html: story.weapon_story.story.replaceAll(
                          "\\n",
                          "<br>",
                        ),
                      }}
                    />
                  ))}
                </div>
              </div>
            </article>
          ))}

          {filteredWeapons.length === 0 && (
            <div className="bg-grey-dark text-beige w-full border border-beige-inactive/50 p-8 text-center">
              <img
                className="inline-block"
                src="/decorations/fio-confused.png"
                alt="Fio confused"
              />
              <p className="mt-4">Sorry, no weapons found.</p>
              <div className="flex justify-center mt-4">
                <button onClick={() => setSearch("")} className="btn">
                  Clear search
                </button>
              </div>
            </div>
          )}
        </div>
      </StoriesLayout>
    </Layout>
  );
}
