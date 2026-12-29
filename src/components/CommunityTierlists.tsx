"use client";

import { tierlists } from "@generated/prisma-nrg/client";
import TierlistListingItem from "@components/TierlistListingItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import ATTRIBUTES from "@utils/attributes";
import { useEffect, useRef, useState, type JSX } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface LoadoutProps {
  tierlists: tierlists[];
}

export default function ListingLoadout({
  tierlists = [],
}: LoadoutProps): JSX.Element {
  const router = useRouter();
  const isFirstMount = useRef(true);

  const [sortBy, setSortBy] = useState("votes");
  const [attribute, setAttribute] = useState("all");
  const [type, setType] = useState("all");

  useEffect(() => {
    if (isFirstMount.current) {
      return;
    }

    router.push(
      `/tierlists/community?attribute=${attribute}&type=${type}&sortBy=${sortBy}`,
    );
  }, [attribute, type, sortBy]);

  useEffect(() => {
    if (type === "costumes") {
      setAttribute("all");
    }
  }, [type]);

  useEffect(() => {
    isFirstMount.current = false;
  }, []);

  return (
    <>
      <div className="flex flex-col items-center md:flex-row gap-y-4 gap-x-4 bg-grey-dark border border-beige/50 p-4 mb-8">
        <FormControl className="mt-8 md:mt-0">
          <InputLabel id="sort-select-label">Sort by</InputLabel>
          <Select
            labelId="sort-select-label"
            value={sortBy}
            label="sort"
            onChange={(e) => setSortBy(e.target.value)}
          >
            <MenuItem value="updated_at">Last updated</MenuItem>
            <MenuItem value="created_at">Created date</MenuItem>
            <MenuItem value="votes">Votes</MenuItem>
          </Select>
        </FormControl>
        <FormControl className="w-32 mt-8 md:mt-0">
          <InputLabel id="attribute-select-label">Type</InputLabel>
          <Select
            labelId="attribute-select-label"
            value={type}
            label="Type"
            onChange={(e) => setType(e.target.value)}
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="costumes">Costumes</MenuItem>
            <MenuItem value="weapons">Weapons</MenuItem>
          </Select>
        </FormControl>
        {type === "weapons" && (
          <FormControl className="w-32 mt-8 md:mt-0">
            <InputLabel id="attribute-select-label">Attribute</InputLabel>
            <Select
              labelId="attribute-select-label"
              value={attribute}
              label="Attribute"
              onChange={(e) => setAttribute(e.target.value)}
            >
              <MenuItem value="all">All</MenuItem>
              {ATTRIBUTES.map((attribute) => (
                <MenuItem key={attribute} value={attribute}>
                  {attribute}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </div>

      {tierlists.length > 0 && (
        <div className="grid grid-cols-1 place-items-center md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tierlists.map((tierlist) => (
            <TierlistListingItem key={tierlist.tierlist_id} {...tierlist} />
          ))}
        </div>
      )}

      {tierlists.length === 0 && (
        <div className="bg-grey-dark text-beige transition-colors w-full border-b border-beige-inactive/50 p-8 text-center rounded-lg">
          <img
            className="inline-block"
            src="/decorations/fio-confused.png"
            alt="Fio confused"
          />
          <p className="mt-4">Sorry, no tierlist found.</p>
          <div className="flex justify-center mt-4">
            <Link href="/tools/tierlist-builder" passHref className="btn">
              Create one!
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
