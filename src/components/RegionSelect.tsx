"use client";

import { type JSX } from "react";
import * as Popover from "@radix-ui/react-popover";
import classNames from "classnames";
import { FiChevronDown } from "react-icons/fi";
import { useReducedMotion } from "@utils/useReducedMotion";
import { useRegionSync } from "@utils/region-client";
import { REGION_OPTIONS } from "@utils/region-icons";
import { trackEvent } from "@utils/umami";

export default function RegionSelect(): JSX.Element {
  const reducedMotion = useReducedMotion();
  const { region, changeRegion } = useRegionSync();

  const current =
    REGION_OPTIONS.find((o) => o.value === region) ?? REGION_OPTIONS[0];

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          className={classNames(
            "flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md cursor-pointer",
            "text-beige hover:bg-beige/10 hover:text-beige-active transition-colors duration-200",
            "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
          )}
          aria-label={`Region: ${current.label}`}
        >
          <span className="flex w-6 justify-center opacity-70">{current.icon}</span>
          <span className="hidden md:inline">{current.label}</span>
          <FiChevronDown size={16} className="text-beige shrink-0" aria-hidden="true" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          align="end"
          className={classNames(
            "z-[10000] bg-grey-dark border border-beige/30 p-2 shadow-2xl",
            "min-w-[140px]",
            reducedMotion
              ? ""
              : "data-[state=open]:animate-popover-in data-[state=closed]:animate-popover-out",
          )}
          style={{
            transformOrigin: "var(--radix-popover-content-transform-origin)",
          }}
        >
          <div className="flex flex-col">
            {REGION_OPTIONS.map((option) => (
              <Popover.Close asChild key={option.value}>
                <button
                  onClick={() => {
                    trackEvent("region-change", {
                      from: region,
                      to: option.value,
                      source: "region-select",
                    });
                    changeRegion(option.value);
                  }}
                  className={classNames(
                    "flex items-center gap-x-2 px-3 py-2 text-sm text-left transition-colors duration-150 cursor-pointer",
                    "focus-visible:outline-2 focus-visible:outline-beige-active",
                    option.value === region
                      ? "bg-beige/15 text-beige-active"
                      : "text-beige-inactive hover:bg-beige/5 hover:text-beige",
                  )}
                >
                  <span className="flex w-6 justify-center opacity-70">{option.icon}</span>
                  {option.label}
                </button>
              </Popover.Close>
            ))}
          </div>
          <Popover.Arrow className="fill-beige/30" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
