"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import WeaponThumbnail from "@components/WeaponThumbnail";
import CostumeThumbnail from "@components/CostumeThumbnail";
import CompanionThumbnail from "@components/CompanionThumbnail";
import DebrisThumbnail from "@components/DebrisThumbnail";
import { CDN_URL } from "@config/constants";
import RARITY from "@utils/rarity";
import MemoirThumbnail from "@components/MemoirThumbnail";
import Radio from "@components/form/Radio";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useState } from "react";
import { LOADOUT_TYPES } from "@store/loadout";
import Element from "@components/Element";
import type {
  character,
  companion,
  costume,
  debris,
  memoir,
  weapon,
} from "@generated/prisma-dump/client";
import type { loadouts, loadout_slots } from "@generated/prisma-nrg/client";
import Link from "next/link";
import SVG from "react-inlinesvg";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import { FiThumbsUp } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useLoadoutsVotes } from "@store/votes";
import axios from "axios";

interface Slot {
  costume: costume & {
    character: character;
  };
  weapons: [weapon, weapon, weapon];
  companion: companion;
  debris: debris;
  memoirs: [memoir, memoir, memoir];
}

interface LoadoutProps {
  loadout: loadouts & {
    loadout_slots: loadout_slots[];
  };
  slots: Slot[];
}

export default function LoadoutPage({ loadout, slots }: LoadoutProps): JSX.Element {
  return (
    <Layout>
      <Meta title={loadout.title} description={loadout.description} />

      <nav className="mb-8">
        <Link href="/loadouts" passHref className="btn">

          <SVG src="/decorations/arrow-left.svg" className="h-6" />
          <span>Go back to loadouts</span>

        </Link>
      </nav>

      <section className="p-8">
        <LoadoutInfo loadout={loadout} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
          {slots.map((slot, index) => (
            <CostumeSlot key={index} {...slot} />
          ))}
        </div>
      </section>
    </Layout>
  );
}

interface LoadoutInfoProps {
  loadout: loadouts & {
    loadout_slots: loadout_slots[];
  };
}

function LoadoutInfo({ loadout }: LoadoutInfoProps) {
  const [createdAt, setCreatedAt] = useState("");
  const router = useRouter();
  const localVotes = useLoadoutsVotes((state) => state.votes);
  const addVote = useLoadoutsVotes((state) => state.addVote);

  const hasVoted = localVotes.includes(loadout.loadout_id);

  async function vote() {
    if (hasVoted) {
      return;
    }

    await axios.post("/api/loadouts/vote", {
      loadout_id: loadout.loadout_id,
    });

    addVote(loadout.loadout_id);

    router.refresh();
  }

  useEffect(() => {
    setCreatedAt(
      formatDistanceToNow(new Date(loadout.created_at), {
        addSuffix: true,
      })
    );
  }, [loadout]);

  return (
    <div className="relative bordered">
      <div className="flex items-center justify-between bg-grey-dark p-4">
        <div>
          <h2 className="text-3xl">{loadout.title}</h2>
          <p className="text-beige">Created {createdAt}</p>
          <Tooltip
            enterTouchDelay={0}
            title={hasVoted ? "You already voted for this loadout" : "Vote"}
          >
            <Chip
              className="pl-2 mt-4"
              onClick={hasVoted ? undefined : vote}
              color={hasVoted ? "success" : "default"}
              variant={hasVoted ? "outlined" : "filled"}
              label={loadout.votes}
              icon={<FiThumbsUp />}
            />
          </Tooltip>
        </div>
        <div className="flex gap-x-4 relative">
          {(loadout.attribute === "all" && (
            <div className="relative flex">
              <div>
                <Element size={32} type="DARK" />
              </div>
              <div className="-ml-3">
                <Element size={32} type="LIGHT" />
              </div>
              <div className="-ml-3">
                <Element size={32} type="FIRE" />
              </div>
              <div className="-ml-3">
                <Element size={32} type="WATER" />
              </div>
              <div className="-ml-3">
                <Element size={32} type="WIND" />
              </div>
            </div>
          )) || <Element size={32} type={loadout.attribute} />}

          <Radio
            name={LOADOUT_TYPES[loadout.type].label}
            value={loadout.type}
            isChecked={true}
          />
        </div>
      </div>

      <div className="bg-grey-dark p-4">
        <p className="bg-beige-darker border border-beige px-2 py-4 w-full">
          {loadout.description}
        </p>
      </div>
    </div>
  );
}

function CostumeSlot({
  costume,
  weapons,
  companion,
  debris,
  memoirs,
}: Slot): JSX.Element {
  return (
    <div className="bg-grey-foreground pb-4">
      <div className="bg-beige-active text-grey-foreground text-lg pl-2 py-1">
        Details
      </div>
      {/* CHARACTER */}
      <div className="grid grid-cols-1 md:grid-cols-3 place-items-center px-2 mt-2">
        <h3 className="text-xl">Character</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 place-items-center px-2">
        <CostumeThumbnail
          href={
            costume?.slug
              ? `/characters/${costume.character.slug}/${costume.slug}`
              : undefined
          }
          src={`${CDN_URL}${costume?.image_path_base}battle.png`}
          alt={`${costume?.title} thumbnail`}
          rarity={RARITY[costume?.rarity]}
        />
      </div>
      {/* WEAPONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 place-items-center px-2 mt-2">
        <h3 className="text-xl">Weapons</h3>
      </div>
      <div className="grid grid-cols-3 place-items-center px-2">
        {weapons.map((weapon: weapon, weaponIndex) => (
          <WeaponThumbnail
            key={weaponIndex}
            href={weapon?.slug ? `/weapons/${weapon?.slug}` : undefined}
            element={weapon?.attribute}
            rarity={weapon?.rarity}
            type={weapon?.weapon_type}
            isDark={weapon?.is_ex_weapon}
            alt={weapon?.name}
            image_path={weapon?.image_path}
          />
        ))}
      </div>
      {/* COMPANION & DEBRIS */}
      <div className="grid grid-cols-3 place-items-center px-2 mt-2">
        <h3 className="text-xl">Companion</h3>
        <h3 className="text-xl col-start-3">Debris</h3>
      </div>
      <div className="px-2 grid grid-cols-3 place-items-center">
        <CompanionThumbnail companion={companion} small />
        <div className="col-start-3">
          <DebrisThumbnail {...debris} />
        </div>
      </div>
      {/* MEMOIRS */}
      <div className="grid grid-cols-3 place-items-center px-2 mt-2">
        <h3 className="text-xl">Memoirs</h3>
      </div>
      <div className="grid grid-cols-3 place-items-center px-2">
        {memoirs.map((memoir, memoirIndex) => (
          <MemoirThumbnail key={memoirIndex} {...memoir} />
        ))}
      </div>
    </div>
  );
}
