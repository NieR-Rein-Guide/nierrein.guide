import * as Tabs from "@radix-ui/react-tabs";
import SVG from "react-inlinesvg";
import { CDN_URL } from "@config/constants";
import { character, costume } from "@generated/prisma-dump/client";
import type { JSX } from "react";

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

export default function CostumeViewTabs({
  currentCharacter,
  currentCostume,
}: {
  currentCharacter: character;
  currentCostume: costume;
}): JSX.Element {
  const costumeImage = currentCostume.image_path_base
    ? `${CDN_URL}${currentCostume.image_path_base}battle.png`
    : "/decorations/costume_empty_standard.png";
  const characterImage = currentCharacter.image_path
    ? `${CDN_URL}${currentCharacter.image_path}`
    : "/icons/characters.png";

  return (
    <>
      <style>{`
        .view-tab[data-radix-collection-item] {
          background-color: transparent;
          color: #bda699;
          transition: color 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .view-tab[data-radix-collection-item]:hover {
          color: #e6e2cf;
        }
        .view-tab[data-radix-collection-item][data-state="active"] {
          background-color: transparent;
          color: #e6e2cf;
        }
        .view-tab .tab-medallion-border {
          background-color: #4a4341;
          transition: background-color 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .view-tab[data-state="active"] .tab-medallion-border {
          background-color: #e6e2cf;
        }
        .view-tab .tab-medallion-img {
          filter: brightness(0.5);
          transition: filter 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .view-tab[data-state="inactive"]:hover .tab-medallion-img {
          filter: brightness(0.75);
        }
        .view-tab[data-state="active"] .tab-medallion-img {
          filter: brightness(1);
        }
        .view-tab .tab-ornament {
          position: relative;
          height: 23px;
          width: 6rem;
          overflow: hidden;
          opacity: 0;
          transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .view-tab .tab-ornament svg {
          position: absolute;
          top: 0;
          height: 23px;
          width: 298px;
          max-width: none;
        }
        .view-tab .tab-ornament-left {
          -webkit-mask-image: linear-gradient(to right, transparent, black 45%);
          mask-image: linear-gradient(to right, transparent, black 45%);
        }
        .view-tab .tab-ornament-left svg {
          right: 0;
        }
        .view-tab .tab-ornament-right {
          -webkit-mask-image: linear-gradient(to left, transparent, black 45%);
          mask-image: linear-gradient(to left, transparent, black 45%);
        }
        .view-tab .tab-ornament-right svg {
          left: 0;
        }
        .view-tab[data-state="active"] .tab-ornament {
          opacity: 1;
        }
        .view-tab[data-state="inactive"]:hover .tab-ornament {
          opacity: 0.4;
        }
        .view-tab .tab-underline {
          position: absolute;
          bottom: 4px;
          left: 50%;
          width: 6px;
          height: 6px;
          transform: translateX(-50%) rotate(45deg);
          background-color: #bda699;
          opacity: 0;
          transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .view-tab[data-state="active"] .tab-underline {
          opacity: 1;
        }
        .view-tab[data-state="inactive"]:hover .tab-underline {
          opacity: 0.4;
        }
        .view-tab:focus-visible {
          outline: 2px solid #e6e2cf;
          outline-offset: 4px;
        }
        @media (prefers-reduced-motion: reduce) {
          .view-tab[data-radix-collection-item],
          .view-tab .tab-medallion-border,
          .view-tab .tab-medallion-img,
          .view-tab .tab-ornament,
          .view-tab .tab-underline {
            transition: none;
          }
        }
      `}</style>

      <Tabs.List className="grid grid-cols-2 gap-6">
        <Tabs.Trigger
          value="costume"
          className="view-tab relative flex items-center justify-center gap-4 py-4 px-2 cursor-pointer"
        >
          <span
            className="tab-ornament tab-ornament-left hidden md:block"
            aria-hidden="true"
          >
            <SVG src="/decorations/line-left-arrow.svg" />
          </span>
          <TabMedallion src={costumeImage} />
          <span className="font-display text-2xl font-bold tracking-wide">
            Costume
          </span>
          <span
            className="tab-ornament tab-ornament-right hidden md:block"
            aria-hidden="true"
          >
            <SVG src="/decorations/line-right-arrow.svg" />
          </span>
          <span className="tab-underline" aria-hidden="true" />
        </Tabs.Trigger>
        <Tabs.Trigger
          value="character"
          className="view-tab relative flex items-center justify-center gap-4 py-4 px-2 cursor-pointer"
        >
          <span
            className="tab-ornament tab-ornament-left hidden md:block"
            aria-hidden="true"
          >
            <SVG src="/decorations/line-left-arrow.svg" />
          </span>
          <TabMedallion src={characterImage} imgClassName="object-top" />
          <span className="font-display text-2xl font-bold tracking-wide">
            Character
          </span>
          <span
            className="tab-ornament tab-ornament-right hidden md:block"
            aria-hidden="true"
          >
            <SVG src="/decorations/line-right-arrow.svg" />
          </span>
          <span className="tab-underline" aria-hidden="true" />
        </Tabs.Trigger>
      </Tabs.List>
    </>
  );
}
