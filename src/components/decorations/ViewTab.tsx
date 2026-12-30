"use client";

import * as Tabs from "@radix-ui/react-tabs";
import SVG from "react-inlinesvg";
import type { JSX } from "react";
import { trackEvent } from "@utils/umami";

const DIAMOND_CLIP = "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)";

function TabMedallion({
  src,
  imgClassName = "",
}: {
  src: string;
  imgClassName?: string;
}): JSX.Element {
  return (
    <div className="relative h-12 w-12 shrink-0" aria-hidden="true">
      <div
        className="tab-medallion-border absolute -inset-1"
        style={{ clipPath: DIAMOND_CLIP }}
      />
      <div className="absolute inset-0" style={{ clipPath: DIAMOND_CLIP }}>
        <img
          src={src}
          alt=""
          className={`tab-medallion-img h-full w-full object-cover ${imgClassName}`}
        />
      </div>
    </div>
  );
}

interface ViewTabProps {
  value: string;
  imageSrc: string;
  label: string;
  imgClassName?: string;
  className?: string;
}

export default function ViewTab({
  value,
  imageSrc,
  label,
  imgClassName = "",
  className = "",
}: ViewTabProps): JSX.Element {
  return (
    <Tabs.Trigger
      value={value}
      onClick={() => {
        trackEvent("tab-change", {
          tab: value,
          label: label.toLowerCase(),
        });
      }}
      className={`view-tab relative flex items-center justify-center gap-4 py-4 px-2 cursor-pointer ${className}`}
    >
      <span
        className="tab-ornament tab-ornament-left hidden md:block"
        aria-hidden="true"
      >
        <SVG src="/decorations/line-left-arrow.svg" />
      </span>
      <TabMedallion src={imageSrc} imgClassName={imgClassName} />
      <span className="font-display text-2xl font-bold tracking-wide">
        {label}
      </span>
      <span
        className="tab-ornament tab-ornament-right hidden md:block"
        aria-hidden="true"
      >
        <SVG src="/decorations/line-right-arrow.svg" />
      </span>
      <span className="tab-underline" aria-hidden="true" />
    </Tabs.Trigger>
  );
}
