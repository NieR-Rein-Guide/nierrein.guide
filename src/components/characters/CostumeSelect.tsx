import { CDN_URL } from "@config/constants";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { character } from "@generated/prisma-dump/client";
import classNames from "classnames";

import type { JSX } from "react";

interface CostumeSelectRow {
  title: string;
  character: character;
  slug: string;
  image_path_base: string;
  release_time: Date;
}

function defaultOnSelect(e, costume: CostumeSelectRow) {
  if (!costume) return;
  // @ts-expect-error location
  window.location = `/characters/${costume.character.slug}/${costume.slug}`;
}

export default function CostumeSelect({
  costumes,
  onSelect = defaultOnSelect,
  label = "Search costume...",
  classes = "w-full md:w-72",
}: {
  costumes: CostumeSelectRow[];
  onSelect?: (e, costume: CostumeSelectRow) => void;
  label?: string;
  classes?: string | string[];
}): JSX.Element {
  return (
    <Autocomplete
      onChange={onSelect}
      className={classNames(classes)}
      options={costumes}
      autoHighlight
      groupBy={(costume) => costume.character.name}
      getOptionLabel={(option) =>
        typeof option === "object" && `${option.title} ${option.character.name}`
      }
      renderOption={(props, option) => (
        <Box
          component="li"
          sx={{ "& > img": { mr: 2, flexShrink: 0 } }}
          {...props}
        >
          <img
            loading="lazy"
            width="40"
            src={`${CDN_URL}${option.image_path_base}battle.png`}
          />
          {option.title}
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          slotProps={{
            ...params.slotProps,
            htmlInput: {
              ...params.slotProps.htmlInput,
              autoComplete: "new-password", // disable autocomplete and autofill
            },
          }}
        />
      )}
    />
  );
}
