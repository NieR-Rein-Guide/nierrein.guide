"use client";

import Link from "next/link";
import Element from "./Element";
import { tierlists } from "@generated/prisma-nrg/client";
import Chip from "@mui/material/Chip";
import axios from "axios";
import { FiThumbsUp } from "react-icons/fi";
import Tooltip from "@mui/material/Tooltip";
import { useTierlistsVotes } from "@store/tierlist-votes";
import { formatDistance } from "date-fns";
import { useCurrentDate } from "@components/CurrentDateProvider";
import Image from "next/image";
import { CDN_URL } from "@config/constants";
import { invalidateAndRefetchApiCache } from "@hooks/useRegionSWR";

export default function TierlistListingItem({
  title,
  tierlist_id,
  attribute,
  type,
  slug,
  votes,
  updated_at,
}: tierlists) {
  const currentDate = useCurrentDate();
  const localVotes = useTierlistsVotes((state) => state.votes);
  const addVote = useTierlistsVotes((state) => state.addVote);

  const hasVoted = localVotes.includes(tierlist_id);

  async function vote() {
    if (hasVoted) {
      return;
    }

    await axios.post("/api/tierlists/vote", {
      tierlist_id,
    });

    addVote(tierlist_id);

    await invalidateAndRefetchApiCache("/api/tierlists-page");
  }

  return (
    <div
      key={tierlist_id}
      className="flex flex-col gap-x-4 bg-grey-dark bordered relative p-8 transition hover:bg-grey-lighter w-full h-full"
    >
      <div className="absolute top-4 right-4 z-40">
        <Tooltip
          enterTouchDelay={0}
          title={hasVoted ? "You already voted for this tierlist" : "Vote"}
        >
          <Chip
            className="pl-2"
            onClick={hasVoted ? undefined : vote}
            color={hasVoted ? "success" : "default"}
            variant={hasVoted ? "outlined" : "filled"}
            label={votes}
            icon={<FiThumbsUp />}
          />
        </Tooltip>
      </div>
      <h3 className="text-xl truncate md:pr-12">{title}</h3>

      <div className="flex justify-between mt-4">
        <div className="flex items-center justify-center w-7 h-7 bg-grey-lighter text-beige border border-beige-inactive/50 rounded-full">
          {type === "costumes" && (
            <Image
              src={`${CDN_URL}ui/character/character001004/character001004_standard.png`}
              height={24}
              width={24}
              alt="Costumes"
            />
          )}
          {type === "weapons" && (
            <Image
              src={`${CDN_URL}ui/weapon/wp001504/wp001504_standard.png`}
              height={24}
              width={24}
              alt="Weapons"
            />
          )}
        </div>

        {type === "weapons" && (
          <>
            {(attribute === "all" && (
              <div className="relative flex">
                <div>
                  <Element size={24} type="DARK" />
                </div>
                <div className="-ml-3">
                  <Element size={24} type="LIGHT" />
                </div>
                <div className="-ml-3">
                  <Element size={24} type="FIRE" />
                </div>
                <div className="-ml-3">
                  <Element size={24} type="WATER" />
                </div>
                <div className="-ml-3">
                  <Element size={24} type="WIND" />
                </div>
              </div>
            )) || <Element size={24} type={attribute} />}
          </>
        )}

        <p className="text-xs text-beige">
          updated{" "}
          {formatDistance(new Date(updated_at), currentDate, {
            addSuffix: true,
          })}
        </p>
      </div>

      <Link
        href={`/tierlist/${slug}`}
        passHref
        title={title}
        className="absolute inset-0 z-10"
      >
        <span className="sr-only">See more about {title}</span>
      </Link>
    </div>
  );
}
