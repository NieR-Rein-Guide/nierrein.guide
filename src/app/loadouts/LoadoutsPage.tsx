"use client";

import type { JSX } from "react";
import Layout from "@components/Layout";
import Meta from "@components/Meta";
import type { loadouts } from "@generated/prisma-nrg/client";
import LoadoutListingItem from "@components/LoadoutListingItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import ATTRIBUTES from "@utils/attributes";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sub } from "date-fns";
import Link from "next/link";
import { useCurrentDate } from "@components/CurrentDateProvider";

interface LoadoutProps {
  loadouts: loadouts[];
}

export default function LoadoutsPage({ loadouts }: LoadoutProps): JSX.Element {
  const currentDate = useCurrentDate();
  const router = useRouter();
  const firstUpdate = useRef(true);

  const defaultFromDate = sub(currentDate, {
    months: 1,
  });

  const [sortBy, setSortBy] = useState("votes");
  const [fromDate] = useState<Date | null>(defaultFromDate);
  const [attribute, setAttribute] = useState("all");
  const [type, setType] = useState("all");

  useEffect(() => {
    if (firstUpdate.current) return;

    router.push(
      `/loadouts?attribute=${attribute}&type=${type}&from=${fromDate.toISOString()}&sortBy=${sortBy}`,
    );
  }, [attribute, type, fromDate, sortBy]);

  useEffect(() => {
    if (firstUpdate.current) {
      firstUpdate.current = false;
      return;
    }
  }, []);

  return (
    <Layout>
      <Meta
        title="Loadouts"
        description="A list of community created loadouts."
        cover="https://nierrein.guide/cover-loadouts.jpg"
      />

      <section>
        <h2 className="overlap">Community loadouts</h2>

        <Link
          href="/tools/loadout-builder"
          passHref
          className="btn mb-4 md:mb-0 top-3 right-4 md:absolute"
        >
          Create a loadout
        </Link>

        <div className="flex flex-col items-center md:flex-row gap-y-4 gap-x-4 bg-grey-dark border border-beige/50 p-4 mb-8">
          <FormControl className="mt-8 md:mt-0">
            <InputLabel id="attribute-select-label">Sort by</InputLabel>
            <Select
              labelId="attribute-select-label"
              value={sortBy}
              label="Attribute"
              onChange={(e) => setSortBy(e.target.value)}
            >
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
              <MenuItem value="quests">Quests</MenuItem>
              <MenuItem value="arena">Arena</MenuItem>
              <MenuItem value="subjugation">Subj.</MenuItem>
            </Select>
          </FormControl>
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
        </div>

        {loadouts.length > 0 && (
          <div className="grid grid-cols-1 place-items-center md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loadouts.map((loadout) => (
              <LoadoutListingItem key={loadout.loadout_id} {...loadout} />
            ))}
          </div>
        )}

        {loadouts.length === 0 && (
          <div className="bg-grey-dark text-beige transition-colors w-full border-b border-beige-inactive/50 p-8 text-center rounded-lg">
            <img
              className="inline-block"
              src="/decorations/fio-confused.png"
              alt="Fio confused"
            />
            <p className="mt-4">Sorry, no loadouts found.</p>
            <div className="flex justify-center mt-4">
              <Link href="/tools/loadout-builder" passHref className="btn">
                Create one!
              </Link>
            </div>
          </div>
        )}
      </section>
    </Layout>
  );
}
