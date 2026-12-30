"use client";

import Link from "next/link";
import classNames from "classnames";
import { usePathname } from "next/navigation";

import type { JSX } from "react";

const GROUPS = [
  {
    label: "Story",
    items: [
      { label: "Main story", href: "/database/stories/main" },
      { label: "Events", href: "/database/stories/events" },
      { label: "Anecdotes", href: "/database/stories/anecdotes" },
    ],
  },
  {
    label: "Characters",
    items: [
      { label: "Characters", href: "/database/stories/characters" },
      { label: "EX characters", href: "/database/stories/ex-characters" },
      {
        label: "Recollections of Dusk",
        href: "/database/stories/rod-characters",
      },
      { label: "Hidden stories", href: "/database/stories/hidden-stories" },
    ],
  },
  {
    label: "Archive",
    items: [
      { label: "Lost archives", href: "/database/stories/lost-archives" },
      { label: "Remnants", href: "/database/stories/remnants" },
      { label: "Memoirs", href: "/database/stories/memoirs" },
    ],
  },
  {
    label: "Collection",
    items: [
      { label: "Costumes", href: "/database/stories/costumes" },
      { label: "Weapons", href: "/database/stories/weapons" },
      { label: "Companions", href: "/database/stories/companions" },
    ],
  },
];

export default function StoriesLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const pathname = usePathname();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8">
      <aside className="col-span-1 lg:col-span-3">
        <nav className="flex flex-col lg:sticky lg:top-16">
          {GROUPS.map((group) => (
            <div key={group.label} className="stories-sidebar__group">
              <p className="stories-sidebar__group-label">{group.label}</p>
              {group.items.map((item) => {
                const isActive = pathname.includes(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={classNames(
                      "stories-sidebar__link",
                      isActive && "stories-sidebar__link--active",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="col-span-1 lg:col-span-9">{children}</div>
    </div>
  );
}
