"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type { JSX } from "react";
import { trackEvent } from "@utils/umami";

const STORY_TABS = [
  { value: "character", label: "Character Story" },
  { value: "ex-story", label: "EX Story" },
  { value: "rod-story", label: "RoD Story" },
  { value: "hidden-story", label: "Hidden Story" },
];

export default function StoryViewTabs(): JSX.Element {
  return (
    <>
      <style>{`
        .story-tab[data-radix-collection-item] {
          position: relative;
          background-color: transparent;
          color: #94918b;
          padding: 0.75rem 0.5rem 1rem;
          cursor: pointer;
          transition: color 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .story-tab[data-radix-collection-item]:hover {
          color: #e6e2cf;
        }
        .story-tab[data-radix-collection-item][data-state="active"] {
          background-color: transparent;
          color: #e6e2cf;
        }
        .story-tab .story-tab-underline {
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
        .story-tab[data-state="active"] .story-tab-underline {
          opacity: 1;
        }
        .story-tab[data-state="inactive"]:hover .story-tab-underline {
          opacity: 0.4;
        }
        .story-tab:focus-visible {
          outline: 2px solid #e6e2cf;
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .story-tab[data-radix-collection-item],
          .story-tab .story-tab-underline {
            transition: none;
          }
        }
      `}</style>

      <Tabs.List className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {STORY_TABS.map((tab) => (
          <Tabs.Trigger
            key={tab.value}
            value={tab.value}
            onClick={() => {
              trackEvent("story-tab-change", {
                tab: tab.value,
                label: tab.label,
              });
            }}
            className="story-tab text-center"
          >
            <span className="font-display text-xl font-bold tracking-wide">
              {tab.label}
            </span>
            <span className="story-tab-underline" aria-hidden="true" />
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </>
  );
}
