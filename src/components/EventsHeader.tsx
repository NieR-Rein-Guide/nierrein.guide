"use client";

import Link from "next/link";
import { useSettingsStore } from "@store/settings";
import { MdViewList } from "react-icons/md";
import { CiViewTimeline } from "react-icons/ci";
import classNames from "classnames";
import type { JSX } from "react";

export default function EventsHeader(): JSX.Element {
  const eventsDisplayType = useSettingsStore(
    (state) => state.eventsDisplayType,
  );
  const setEventsDisplayType = useSettingsStore(
    (state) => state.setEventsDisplayType,
  );

  return (
    <div
      className={classNames(
        "hidden lg:flex items-center justify-between",
        eventsDisplayType === "timeline" ? "mb-4" : "",
      )}
    >
      <Link href="/events" passHref className="btn">
        See all events
      </Link>

      <div
        className="relative inline-flex items-center bg-grey-dark border border-beige/20 rounded-none p-0.5 mb-6"
        role="tablist"
        aria-label="Events view"
      >
        <button
          role="tab"
          aria-selected={eventsDisplayType === "listing"}
          onClick={() => setEventsDisplayType("listing")}
          className={classNames(
            "relative z-10 flex items-center gap-x-1 px-3 py-1 text-xs font-labor transition-colors duration-150 cursor-pointer",
            "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
            eventsDisplayType === "listing"
              ? "text-beige-active bg-beige/15"
              : "text-beige-inactive hover:text-beige transition-colors duration-150",
          )}
        >
          <MdViewList size={14} />
          <span>Listing</span>
        </button>
        <button
          role="tab"
          aria-selected={eventsDisplayType === "timeline"}
          onClick={() => setEventsDisplayType("timeline")}
          className={classNames(
            "relative z-10 flex items-center gap-x-1 px-3 py-1 text-xs font-labor transition-colors duration-150 cursor-pointer",
            "focus-visible:outline-2 focus-visible:outline-beige-active focus-visible:outline-offset-2",
            eventsDisplayType === "timeline"
              ? "text-beige-active bg-beige/15"
              : "text-beige-inactive hover:text-beige transition-colors duration-150",
          )}
        >
          <CiViewTimeline size={14} />
          <span>Timeline</span>
        </button>
      </div>
    </div>
  );
}
