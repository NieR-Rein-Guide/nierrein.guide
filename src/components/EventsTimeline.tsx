"use client";

import type { Event } from "@models/types";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMedia } from "react-use";
import classNames from "classnames";
import { differenceInDays } from "date-fns";
import BtnSecondary from "./btn/secondary";
import { EventsListing } from "@components/events/EventsListing";
import { useSettingsStore } from "@store/settings";
import { eventsTypes } from "@utils/eventsTypes";
import { useCurrentTimestamp } from "@components/CurrentDateProvider";

const GROUP_ENTRIES = Object.entries(eventsTypes);
const GROUP_KEYS = new Set(GROUP_ENTRIES.map(([key]) => key));
const GROUPS = GROUP_ENTRIES.map(([, group]) => group.label);

const DAY_MS = 24 * 60 * 60 * 1000;
const BAR_HEIGHT = 28;
const LANE_GAP = 6;
const ROW_PAD_Y = 8;
const MIN_BAR_WIDTH = 6;
const LABEL_MIN_WIDTH = 56;
const WINDOW_MONTHS = 3;
const MIN_PX_PER_DAY = 4;
const MAX_PX_PER_DAY = 16;
const FALLBACK_PX_PER_DAY = 8;

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const STATUS_STYLES = {
  active: {
    bar: "border-green-300/70 bg-green-300/10 hover:bg-green-300/20",
  },
  ending: {
    bar: "border-orange-300/70 bg-orange-300/10 hover:bg-orange-300/20",
  },
  upcoming: {
    bar: "border-violet-400/70 bg-violet-400/10 hover:bg-violet-400/20",
  },
  ended: {
    bar: "border-red-300/40 bg-red-300/5 hover:bg-red-300/10",
  },
} as const;

type Status = keyof typeof STATUS_STYLES;

function startOfMonth(timestamp: number): number {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), 1).getTime();
}

function addMonths(timestamp: number, count: number): number {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth() + count, 1).getTime();
}

type DatedEvent = {
  item: Event;
  start: number;
  end: number;
};

function getDatedEvents(items: Event[]): DatedEvent[] {
  const dated: DatedEvent[] = [];

  for (const item of items) {
    const start = new Date(item.attributes.start_date).getTime();
    const end = new Date(item.attributes.end_date).getTime();

    if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
      dated.push({ item, start, end });
    }
  }

  return dated;
}

function getDomain(dated: DatedEvent[], minDays: number) {
  if (dated.length === 0) return null;

  let latestEnd = -Infinity;
  let earliestStart = Infinity;

  for (const entry of dated) {
    if (entry.end > latestEnd) latestEnd = entry.end;
    if (entry.start < earliestStart) earliestStart = entry.start;
  }

  const end = addMonths(startOfMonth(latestEnd), 1);
  const earliestMonth = startOfMonth(earliestStart);
  let start = addMonths(end, -WINDOW_MONTHS);

  while ((end - start) / DAY_MS < minDays && start > earliestMonth) {
    start = addMonths(start, -1);
  }

  return { start, end, days: (end - start) / DAY_MS };
}

function buildTimeline(
  dated: DatedEvent[],
  domain: { start: number; end: number; days: number },
  now: number,
  pxPerDay: number,
) {
  const pxPerMs = pxPerDay / DAY_MS;
  const totalWidth = domain.days * pxPerDay;

  const eventsByGroup = new Map<string, DatedEvent[]>();

  for (const entry of dated) {
    if (entry.end <= domain.start || entry.start >= domain.end) continue;

    const type = entry.item.attributes.type;
    const key = type
      ? GROUP_KEYS.has(type)
        ? type
        : undefined
      : GROUP_ENTRIES.find(([, group]) =>
          entry.item.attributes.title.includes(group.label),
        )?.[0];

    if (!key) continue;

    const group = eventsByGroup.get(key);
    if (group) {
      group.push(entry);
    } else {
      eventsByGroup.set(key, [entry]);
    }
  }

  const months: {
    left: number;
    width: number;
    label: string;
    monthIndex: number;
    year: number;
  }[] = [];
  for (let ts = domain.start; ts < domain.end; ts = addMonths(ts, 1)) {
    const next = addMonths(ts, 1);
    const date = new Date(ts);
    months.push({
      left: (ts - domain.start) * pxPerMs,
      width: (next - ts) * pxPerMs,
      label: MONTHS_SHORT[date.getMonth()],
      monthIndex: date.getMonth(),
      year: date.getFullYear(),
    });
  }

  const years: { year: number; left: number; width: number }[] = [];
  for (const month of months) {
    const last = years[years.length - 1];
    if (last && last.year === month.year) {
      last.width += month.width;
    } else {
      years.push({ year: month.year, left: month.left, width: month.width });
    }
  }

  const groups = GROUP_ENTRIES.map(([key]) => {
    const events = eventsByGroup.get(key) ?? [];
    const sorted = [...events].sort(
      (a, b) => a.start - b.start || a.end - b.end,
    );
    const laneEnds: number[] = [];
    const bars = sorted.map((entry) => {
      let lane = laneEnds.findIndex((end) => end <= entry.start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(entry.end);
      } else {
        laneEnds[lane] = entry.end;
      }

      const status: Status =
        entry.start > now
          ? "upcoming"
          : entry.end <= now
            ? "ended"
            : differenceInDays(new Date(entry.end), new Date(now)) <= 7
              ? "ending"
              : "active";

      const visibleStart = Math.max(entry.start, domain.start);
      const visibleEnd = Math.min(entry.end, domain.end);

      return {
        id: entry.item.id,
        slug: entry.item.attributes.slug,
        title: entry.item.attributes.title,
        start: entry.start,
        end: entry.end,
        days: Math.max(1, Math.round((entry.end - entry.start) / DAY_MS)),
        left: (visibleStart - domain.start) * pxPerMs,
        width: Math.max((visibleEnd - visibleStart) * pxPerMs, MIN_BAR_WIDTH),
        lane,
        status,
      };
    });
    const laneCount = Math.max(laneEnds.length, 1);

    return {
      key,
      bars,
      rowHeight:
        laneCount * BAR_HEIGHT + (laneCount - 1) * LANE_GAP + ROW_PAD_Y * 2,
    };
  }).filter((group) => group.bars.length > 0);

  const todayLeft =
    now >= domain.start && now <= domain.end
      ? (now - domain.start) * pxPerMs
      : null;

  return { months, years, groups, totalWidth, todayLeft };
}

export default function EventsTimeline({
  items,
  hasBtn = false,
}: {
  items: Event[];
  hasBtn?: boolean;
}) {
  const isMobile = useMedia("(max-width: 1279px)", true);
  const eventsDisplayType = useSettingsStore(
    (state) => state.eventsDisplayType,
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const currentTimestamp = useCurrentTimestamp();
  const now = currentTimestamp || Date.now();

  const showTimeline = !isMobile && eventsDisplayType === "timeline";

  const dated = useMemo(() => getDatedEvents(items), [items]);
  const minDays = containerWidth > 0 ? containerWidth / MAX_PX_PER_DAY : 0;
  const domain = useMemo(() => getDomain(dated, minDays), [dated, minDays]);

  const pxPerDay =
    domain && containerWidth > 0
      ? Math.max(MIN_PX_PER_DAY, containerWidth / domain.days)
      : FALLBACK_PX_PER_DAY;

  const timeline = useMemo(
    () => (domain ? buildTimeline(dated, domain, now, pxPerDay) : null),
    [dated, domain, now, pxPerDay],
  );

  useEffect(() => {
    if (!showTimeline) return;
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(element);
    setContainerWidth(element.getBoundingClientRect().width);

    return () => observer.disconnect();
  }, [showTimeline]);

  useEffect(() => {
    const element = containerRef.current;
    if (element && showTimeline) {
      element.scrollLeft = element.scrollWidth;
    }
  }, [showTimeline, timeline]);

  if (!showTimeline) {
    const eventsGroups: Record<string, Event[]> = items.reduce(
      (acc, item) => {
        for (const group of GROUPS) {
          if (acc[group].length < 2 && item.attributes.title.includes(group)) {
            acc[group].push(item);
          }
        }
        return acc;
      },
      Object.fromEntries(GROUPS.map((group): [string, Event[]] => [group, []])),
    );

    for (const group of GROUPS) {
      eventsGroups[group].reverse();
    }

    return (
      <div className="container">
        <div className="px-4 md:px-0">
          {GROUPS.map((group) => {
            const events = eventsGroups[group];
            if (events.length === 0) return null;
            return (
              <EventsListing
                key={group}
                label={group}
                events={events}
                containerClasses="my-8"
                cardClasses="grid grid-cols-1"
                type={group}
                cardContainerClasses="grid grid-cols-1 lg:grid-cols-2 gap-16"
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (!timeline) {
    return (
      <p className="px-4 py-8 text-center text-beige-inactive">
        No events to display.
      </p>
    );
  }

  return (
    <div className="border-y border-beige/50 bg-grey-dark py-6">
      <div ref={containerRef} className="overflow-x-auto">
        <div className="min-w-full" style={{ width: timeline.totalWidth }}>
          <div aria-hidden="true">
            <div className="relative" style={{ width: timeline.totalWidth }}>
              <div className="relative h-6 border-b border-beige/10">
                {timeline.years.map((year) => (
                  <div
                    key={year.year}
                    className="absolute top-0 flex h-full items-center justify-center border-l border-beige/20 text-xs text-beige-inactive"
                    style={{ left: year.left, width: year.width }}
                  >
                    {year.year}
                  </div>
                ))}
              </div>
              <div className="relative h-8">
                {timeline.months.map((month, index) => (
                  <div
                    key={index}
                    className="absolute top-0 flex h-full items-center justify-center border-l border-white/5 text-[11px] text-beige-inactive"
                    style={{ left: month.left, width: month.width }}
                  >
                    {month.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative">
            {timeline.months.map((month, index) => (
              <div
                key={index}
                aria-hidden="true"
                className={classNames(
                  "pointer-events-none absolute top-0 bottom-0 border-l",
                  month.monthIndex === 0
                    ? "border-beige/15"
                    : "border-white/5",
                )}
                style={{ left: month.left }}
              />
            ))}

            {timeline.todayLeft !== null && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 z-10 border-l border-dashed border-beige-active/70"
                style={{ left: timeline.todayLeft }}
              >
                <span className="absolute -top-1 -left-[5px] h-2.5 w-2.5 rotate-45 bg-beige-active" />
              </div>
            )}

            {timeline.groups.map((group) => (
              <div
                key={group.key}
                className="relative border-t border-beige/10"
                style={{
                  width: timeline.totalWidth,
                  height: group.rowHeight,
                }}
              >
                {group.bars.map((bar) => {
                  const status = STATUS_STYLES[bar.status];

                  return (
                    <Link
                      key={bar.id}
                      href={`/event/${bar.slug}`}
                      aria-label={bar.title}
                      title={`${bar.title}\n${new Date(
                        bar.start,
                      ).toLocaleDateString()} - ${new Date(
                        bar.end,
                      ).toLocaleDateString()} (${bar.days} days)`}
                      className={classNames(
                        "absolute flex items-center overflow-hidden border-l-2 px-2 text-xs whitespace-nowrap text-beige transition-colors",
                        status.bar,
                        bar.status === "ended" &&
                          "opacity-60 hover:opacity-100",
                      )}
                      style={{
                        left: bar.left,
                        width: bar.width,
                        top: ROW_PAD_Y + bar.lane * (BAR_HEIGHT + LANE_GAP),
                        height: BAR_HEIGHT,
                      }}
                    >
                      {bar.width >= LABEL_MIN_WIDTH && (
                        <span className="truncate">{bar.title}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {hasBtn && (
        <div className="mt-8 flex justify-center">
          <BtnSecondary href="/events">See all events</BtnSecondary>
        </div>
      )}
    </div>
  );
}
