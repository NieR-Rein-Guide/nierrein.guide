"use client";

import type { JSX } from "react";
import Link from "next/link";
import classNames from "classnames";
import { usePathname } from "next/navigation";
import { umamiClick } from "@utils/umami";

const ITEMS = [
  {
    label: "Main story",
    href: "/database/stories/main",
  },
  {
    label: "Characters",
    href: "/database/stories/characters",
  },
  {
    label: "EX characters",
    href: "/database/stories/ex-characters",
  },
  {
    label: "Recollections of Dusk",
    href: "/database/stories/rod-characters",
  },
  {
    label: "Events",
    href: "/database/stories/events",
  },
  {
    label: "Anecdotes",
    href: "/database/stories/anecdotes",
  },
  {
    label: "Hidden stories",
    href: "/database/stories/hidden-stories",
  },
  {
    label: "Lost archives",
    href: "/database/stories/lost-archives",
  },
  {
    label: "Costumes",
    href: "/database/stories/costumes",
  },
  {
    label: "Weapons",
    href: "/database/stories/weapons",
  },
  {
    label: "Companions",
    href: "/database/stories/companions",
  },
  {
    label: "Memoirs",
    href: "/database/stories/memoirs",
  },
];

export function StoriesNavbar(): JSX.Element {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col p-4 bg-grey-foreground border border-beige/30">
      {ITEMS.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={classNames(
            "flex items-center justify-center text-center p-4 transition-colors ease-out-cubic relative bordered",
            pathname.includes(item.href)
              ? "active bg-beige active"
              : "bg-grey-lighter",
            umamiClick(`story-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`),
          )}
        >
          <span
            className={classNames(
              "font-display font-bold text-xl tracking-wider transition-colors ease-out-cubic",
              pathname.includes(item.href)
                ? "text-grey-lighter"
                : "text-beige"
            )}
          >
            {item.label}
          </span>
        </Link>
      ))}
    </aside>
  );
}
