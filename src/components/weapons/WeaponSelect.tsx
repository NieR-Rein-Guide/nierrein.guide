import type { JSX } from "react";
import { CDN_URL } from "@config/constants";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import {
  weapon,
  weapon_ability,
  weapon_ability_link,
  weapon_skill,
  weapon_skill_link,
  weapon_stat,
} from "@generated/prisma-dump/client";
import classNames from "classnames";

type WeaponSelectRow = weapon & {
  weapon_ability_link: (weapon_ability_link & {
    weapon_ability: weapon_ability;
  })[];
  weapon_skill_link: (weapon_skill_link & {
    weapon_skill: weapon_skill;
  })[];
  weapon_stat: weapon_stat[];
};

function defaultOnSelect(e, weapon: WeaponSelectRow) {
  if (!weapon) return;
  // @ts-expect-error location
  window.location = `/weapons/${weapon.slug}`;
}

export default function WeaponSelect({
  weapons,
  onSelect = defaultOnSelect,
  label = "Search weapons...",
  classes = "w-full md:w-72",
  defaultValue = null,
}: {
  weapons: WeaponSelectRow[];
  onSelect?: (e, weapon: WeaponSelectRow) => void;
  label?: string;
  classes?: string | string[];
  defaultValue?: WeaponSelectRow;
}): JSX.Element {
  return (
    <Autocomplete
      value={defaultValue}
      onChange={onSelect}
      className={classNames(classes)}
      options={weapons}
      autoHighlight
      groupBy={(weapon) => weapon.weapon_type}
      getOptionLabel={(option) =>
        typeof option === "object" && `${option.name}`
      }
      renderOption={(props, option) => (
        <Box
          key={option.weapon_id}
          component="li"
          sx={{ "& > img": { mr: 2, flexShrink: 0 } }}
          {...props}
        >
          <img
            loading="lazy"
            width="40"
            src={`${CDN_URL}${option.image_path}standard.png`}
          />
          {option.name}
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
