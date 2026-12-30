"use client";

import { type JSX } from "react";
import * as Popover from "@radix-ui/react-popover";
import classNames from "classnames";
import { FiSettings } from "react-icons/fi";
import Switch from "@mui/material/Switch";
import { useSettingsStore } from "@store/settings";
import { useReducedMotion } from "@utils/useReducedMotion";
import { useRegionSync } from "@utils/region-client";
import { REGION_OPTIONS } from "@utils/region-icons";
import { trackEvent } from "@utils/umami";
import AwakeningLevelSelect from "@components/AwakeningLevelSelect";
import CursedGodSlabsSelect from "@components/CursedGodSlabsSelect";
import StoneSlabsSelect from "@components/StoneSlabsSelect";
import Checkbox from "@components/form/Checkbox";

interface SettingsDropdownProps {
  triggerClassName?: string;
  iconSize?: number;
}

export default function SettingsDropdown({
  triggerClassName,
  iconSize = 16,
}: SettingsDropdownProps): JSX.Element {
  const reducedMotion = useReducedMotion();
  const { region, changeRegion } = useRegionSync();
  const showInventory = useSettingsStore((s) => s.showInventory);
  const setShowInventory = useSettingsStore((s) => s.setShowInventory);
  const isExalted = useSettingsStore((s) => s.isExalted);
  const setIsExalted = useSettingsStore((s) => s.setIsExalted);

  const activeCount = showInventory ? 1 : 0;

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          className={classNames(
            "relative flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md cursor-pointer",
            "text-beige hover:bg-beige/10 hover:text-beige-active transition-colors duration-200",
            "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
            triggerClassName,
          )}
          aria-label="Settings"
        >
          <FiSettings size={iconSize} className="opacity-70" />
          <span className="hidden md:inline">Settings</span>
          {activeCount > 0 && (
            <span className="flex items-center justify-center min-w-4 h-4 px-1 text-[10px] bg-beige-active text-grey-dark rounded-full font-semibold">
              {activeCount}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          align="end"
          className={classNames(
            "z-[10000] bg-grey-dark border border-beige/30 p-6 shadow-2xl",
            "w-[min(90vw,360px)] max-h-[70vh] overflow-y-auto",
            reducedMotion
              ? ""
              : "data-[state=open]:animate-popover-in data-[state=closed]:animate-popover-out",
          )}
          style={{
            transformOrigin: "var(--radix-popover-content-transform-origin)",
          }}
        >
          <h3 className="text-lg font-display text-beige-active mb-4">
            Settings
          </h3>

          <div className="flex flex-col gap-y-4">
            <div className="flex flex-col gap-y-2 xl:hidden">
              <span className="text-beige text-sm">Region</span>
              <div className="flex gap-x-2">
                {REGION_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      trackEvent("region-change", {
                        from: region,
                        to: option.value,
                        source: "settings-dropdown",
                      });
                      changeRegion(option.value);
                    }}
                    className={classNames(
                      "flex flex-1 items-center justify-center gap-x-2 px-3 py-2 text-sm cursor-pointer",
                      "border transition-colors duration-150",
                      "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
                      option.value === region
                        ? "bg-beige/15 border-beige/60 text-beige-active"
                        : "bg-grey-dark border-beige/20 text-beige-inactive hover:border-beige/50 hover:text-beige",
                    )}
                  >
                    <span className="flex w-6 justify-center opacity-70">
                      {option.icon}
                    </span>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <Checkbox
              label="Only inventory"
              isChecked={showInventory}
              setState={(e) => {
                trackEvent("setting-change", {
                  setting: "show-inventory",
                  value: e.target.checked,
                });
                setShowInventory(e.target.checked);
              }}
            />

            <div className="flex justify-between items-center bg-grey-dark p-2 border border-beige/50">
              <label htmlFor="exalt" className="text-beige cursor-pointer text-sm">
                Exalted/Refined
              </label>
              <Switch
                id="exalt"
                size="small"
                onChange={(e) => {
                  trackEvent("setting-change", {
                    setting: "is-exalted",
                    value: e.target.checked,
                  });
                  setIsExalted(e.target.checked);
                }}
                checked={isExalted}
              />
            </div>

            <AwakeningLevelSelect />
            <StoneSlabsSelect />
            <CursedGodSlabsSelect />
          </div>

          <Popover.Arrow className="fill-beige/30" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
