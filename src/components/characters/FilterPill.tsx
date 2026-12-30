"use client";

import { type JSX, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import classNames from "classnames";
import { useReducedMotion } from "@utils/useReducedMotion";

interface FilterPillProps {
  label: string;
  isActive: boolean;
  activeCount?: number;
  children: ReactNode;
  onClear?: () => void;
  contentClassName?: string;
}

export default function FilterPill({
  label,
  isActive,
  activeCount = 0,
  children,
  onClear,
  contentClassName,
}: FilterPillProps): JSX.Element {
  const reducedMotion = useReducedMotion();

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          className={classNames(
            "group relative flex items-center gap-x-2 px-4 py-2 text-sm font-labor cursor-pointer",
            "border transition-colors duration-150",
            "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
            isActive
              ? "bg-beige/15 border-beige/60 text-beige-active"
              : "bg-grey-dark border-beige/20 text-beige-inactive hover:border-beige/50 hover:text-beige transition-colors duration-150",
          )}
        >
          <span
            className={classNames(
              "inline-block w-2 h-2 rotate-45 border transition-colors duration-150",
              isActive
                ? "bg-beige-active border-beige-active"
                : "border-beige/40 group-hover:border-beige transition-colors duration-150",
            )}
            aria-hidden="true"
          />
          <span>{label}</span>
          {isActive && activeCount > 0 && (
            <span className="flex items-center justify-center min-w-5 h-5 px-1 text-xs bg-beige-active text-grey-dark rounded-full font-semibold">
              {activeCount}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          align="start"
          className={classNames(
            "z-50 bg-grey-dark border border-beige/30 p-6 shadow-2xl",
            "max-h-[70vh] overflow-y-auto",
            contentClassName ?? "w-[min(90vw,420px)]",
            reducedMotion
              ? ""
              : "data-[state=open]:animate-popover-in data-[state=closed]:animate-popover-out",
          )}
          style={{
            transformOrigin: "var(--radix-popover-content-transform-origin)",
          }}
        >
          {children}
          <Popover.Arrow className="fill-beige/30" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
