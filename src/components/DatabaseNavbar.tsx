"use client";

import { useSettingsStore } from "@store/settings";
import { usePathname } from "next/navigation";
import * as Popover from "@radix-ui/react-popover";

import loadoutsIcon from "../../public/icons/loadout.png";
import charactersIcon from "../../public/icons/characters.png";
import abilitiesIcon from "../../public/icons/abilities.png";
import debrisIcon from "../../public/icons/debris.png";
import companionsIcon from "../../public/icons/companions.png";
import memoirsIcon from "../../public/icons/memoirs.png";
import emblemsIcon from "../../public/icons/emblems.png";
import storiesIcon from "../../public/icons/stories.png";
import noticesIcon from "../../public/icons/notices.png";
import eventsIcon from "../../public/icons/events.png";
import Button from "@mui/material/Button";
import Checkbox from "./form/Checkbox";
import { FiFilter } from "react-icons/fi";
import { useCostumesFilters } from "@store/costumes-filters";
import { trackEvent } from "@utils/umami";

import type { JSX } from "react";

const SUPPORTED_MULTIPLE_DISPLAY = ["/characters", "/weapons"];

export const ITEMS = [
  {
    label: "Costumes",
    href: "/characters",
    icon: charactersIcon,
  },
  {
    label: "Weapons",
    href: "/weapons",
    icon: loadoutsIcon,
  },
  {
    label: "Abilities",
    href: "/database/abilities",
    icon: abilitiesIcon,
  },
  {
    label: "Debris",
    href: "/database/debris",
    icon: debrisIcon,
  },
  {
    label: "Companions",
    href: "/database/companions",
    icon: companionsIcon,
  },
  {
    label: "Memoirs",
    href: "/database/memoirs",
    icon: memoirsIcon,
  },
  {
    label: "Emblems",
    href: "/database/emblems",
    icon: emblemsIcon,
  },
  {
    label: "Stories",
    href: "/database/stories/main",
    icon: storiesIcon,
  },
  {
    label: "Notices",
    href: "/notices",
    icon: noticesIcon,
  },
  {
    label: "Events",
    href: "/events",
    icon: eventsIcon,
  },
];

export default function DatabaseNavbar({
  children,
  middleChildren,
}: {
  children?: JSX.Element[] | JSX.Element;
  middleChildren?: JSX.Element[] | JSX.Element;
}) {
  const pathname = usePathname();
  const databaseDisplayType = useSettingsStore(
    (state) => state.databaseDisplayType,
  );
  const order = useSettingsStore((state) => state.order);
  const setOrder = useSettingsStore((state) => state.setOrder);
  const hasFilters = useCostumesFilters((state) => state.computed.hasFilters);
  const activeCount = useCostumesFilters((state) => state.computed.activeCount);

  if (SUPPORTED_MULTIPLE_DISPLAY.includes(pathname)) {
    return (
      <div className="flex flex-col gap-y-4">
        <div className="flex items-center flex-col-reverse gap-y-4 sm:flex-row justify-between mb-2">
          <div className="flex gap-x-4">
            {children && (
              <Popover.Root>
                <Popover.Trigger asChild>
                  <Button
                    color={hasFilters ? "secondary" : "primary"}
                    variant="outlined"
                    component="label"
                    startIcon={<FiFilter />}
                    onClick={() => {
                      trackEvent("filter-panel-open", {
                        page: pathname,
                        has_filters: hasFilters,
                        active_count: activeCount,
                      });
                    }}
                  >
                    <span>
                      {hasFilters ? `${activeCount} filters applied` : "Filter"}
                    </span>
                  </Button>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    className="PopoverContent bg-grey-dark border border-beige/50 p-4"
                    sideOffset={5}
                  >
                    <div className="grid md:grid-cols-2 gap-2 max-w-xl">
                      {children}
                    </div>
                    <Popover.Arrow className="PopoverArrow" />
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            )}

            {["grid", "compact"].includes(databaseDisplayType) && (
              <Checkbox
                label="Library view"
                isChecked={order === "library"}
                setState={() => {
                  const newOrder = order === "desc" ? "library" : "desc";
                  trackEvent("sort-change", {
                    label: "order",
                    value: newOrder,
                    source: "database-navbar",
                  });
                  setOrder(newOrder);
                }}
              />
            )}
          </div>

          {middleChildren}
        </div>
      </div>
    );
  }

  return null;
}
