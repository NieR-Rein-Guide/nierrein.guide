"use client";

import Image from "next/image";
import Link from "next/link";
import type { Event } from "@models/types";
import { differenceInDays, formatDistance } from "date-fns";
import {
  useCurrentDate,
  useCurrentTimestamp,
} from "@components/CurrentDateProvider";
import classNames from "classnames";
import { FiClock } from "react-icons/fi";
import { MdHourglassEmpty, MdHourglassTop } from "react-icons/md";
import { FaCalendarCheck } from "react-icons/fa";
import { CostumeThumbnailPin } from "@components/characters/CostumeThumbnailPin";
import { useRegionSWR } from "@hooks/useRegionSWR";
import { useIntersectionObserver } from "react-intersection-observer-hook";
import { eventsTypes } from "@utils/eventsTypes";

export function EventsListing({
  type = "",
  label,
  events,
  containerClasses = "",
  cardContainerClasses = "flex flex-col gap-y-12 mx-auto",
  cardClasses = "grid grid-cols-1 md:grid-cols-2",
}: {
  type: string;
  label: string;
  events: Event[];
  containerClasses?: string | string[];
  cardContainerClasses?: string | string[];
  cardClasses?: string | string[];
}) {
  return (
    <div className={classNames(containerClasses)}>
      <div className="flex items-center justify-between mb-8">
        <h2 className="flex gap-x-2 items-center text-3xl">
          {eventsTypes[type]?.icon}
          {label}
        </h2>

        {events.length > 0 && (
          <p className="bg-brown px-2 py-1">
            {events.length} event{events.length > 1 ? "s" : ""}
          </p>
        )}
      </div>

      <div
        className={classNames(
          cardContainerClasses,
          "[&>*]:min-w-0 [&>*]:[content-visibility:auto] [&>*]:[contain-intrinsic-size:auto_400px]",
        )}
      >
        {events.map((event) => (
          <EventItem key={event.id} {...event} cardClasses={cardClasses} />
        ))}

        {events.length === 0 && <h2 className="text-2xl">No events</h2>}
      </div>
    </div>
  );
}

export function EventItem({
  id,
  attributes,
  cardClasses,
}: Event & { cardClasses?: string | string[] }) {
  const currentDate = useCurrentDate();
  const currentTimestamp = useCurrentTimestamp();
  const endDate = new Date(attributes.end_date);
  const startDate = new Date(attributes.start_date);
  const isInFuture = startDate > currentDate;
  const isEnded = endDate.getTime() <= currentTimestamp;
  const isNearlyEnded = differenceInDays(endDate, currentDate) <= 7;
  const [ref, { entry }] = useIntersectionObserver();
  const isVisible = entry && entry.isIntersecting;

  return (
    <div ref={ref}>
      <div
        className={classNames(
          cardClasses,
          "relative bg-grey-dark border transition-colors duration-150",
          {
            "border-beige/20 hover:border-beige/100 transition-colors duration-150": isEnded && !isInFuture,
            "border-green-300/60 hover:border-green-300/100 transition-colors duration-150":
              !isEnded && !isNearlyEnded && !isInFuture,
            "border-orange-300/60 hover:border-orange-300/100 transition-colors duration-150":
              isNearlyEnded && !isEnded && !isInFuture,
            "border-violet-400 hover:border-violet-400/100 transition-colors duration-150": isInFuture,
          },
        )}
      >
        <div className="flex flex-col justify-between p-6">
          <h3 className="flex items-baseline gap-x-2 text-2xl text-beige mb-2 md:mb-0">
            <span
              className={classNames("inline-block rounded-full h-3 w-3", {
                "bg-red-300": isEnded && !isInFuture,
                "bg-green-300": !isEnded && !isNearlyEnded && !isInFuture,
                "bg-orange-300": isNearlyEnded && !isEnded && !isInFuture,
                "bg-violet-400": isInFuture,
              })}
            ></span>
            <span className="flex-1">{attributes.title}</span>
          </h3>
          <div>
            <p className="text-sm flex gap-x-1 items-center">
              {!isEnded && !isInFuture && (
                <>
                  <MdHourglassTop />{" "}
                  <span>Ends in {formatDistance(endDate, currentDate)}</span>
                </>
              )}
              {isInFuture && (
                <>
                  <MdHourglassEmpty />{" "}
                  <span>
                    Starts in {formatDistance(startDate, currentDate)}
                  </span>
                </>
              )}
              {isEnded && (
                <>
                  <FaCalendarCheck />
                  <span>
                    Ended{" "}
                    {formatDistance(endDate, currentDate, {
                      addSuffix: true,
                    })}{" "}
                  </span>
                </>
              )}
            </p>
            <p className="flex gap-x-1 items-center text-sm">
              <FiClock /> {differenceInDays(endDate, startDate)} days
            </p>
            <div className="flex items-end justify-between">
              <p className="text-xs">
                {startDate.toLocaleDateString()} -{" "}
                {endDate.toLocaleDateString()}
              </p>

              {attributes.gems && (
                <p className="flex items-center gap-x-2 text-rarity-4">
                  <img
                    className="h-6"
                    height="24"
                    src="/icons/gem.png"
                    alt="gem"
                  />
                  <span>{attributes.gems}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {attributes?.image && (
          <Image
            style={{ width: "100%", height: "auto" }}
            src={
              attributes.image?.data?.attributes?.formats?.large?.url ??
              attributes.image?.data?.attributes?.formats?.medium?.url ??
              attributes.image?.data?.attributes?.formats?.small?.url
            }
            alt={`${attributes.title} thumbnail`}
            height={
              attributes.image?.data?.attributes?.formats?.large?.height ??
              attributes.image?.data?.attributes?.formats?.medium?.height ??
              attributes.image?.data?.attributes?.formats?.small?.height
            }
            width={
              attributes.image?.data?.attributes?.formats?.large?.width ??
              attributes.image?.data?.attributes?.formats?.medium?.width ??
              attributes.image?.data?.attributes?.formats?.small?.width
            }
          />
        )}

        <Link
          href={`/event/${attributes.slug}`}
          passHref={true}
          title="View event"
          className="absolute inset-0"
        >
          <span className="sr-only">View event</span>
        </Link>

        {isNearlyEnded && !isEnded && !isInFuture && (
          <span className="inline-block py-1 px-2 bg-orange-300 text-black absolute -top-4 md:-right-4 text-sm">
            Ends in {formatDistance(endDate, currentDate)}!
          </span>
        )}

        {isInFuture && (
          <span className="inline-block py-1 px-2 bg-grey-dark text-violet-400 absolute -top-4 md:-right-4 text-sm border border-violet-400/50">
            Starts in {formatDistance(startDate, currentDate)}!
          </span>
        )}
      </div>

      {isVisible && <EventCostumes id={id} />}
    </div>
  );
}

interface EventCostume {
  costume_id: number;
  slug: string;
  title: string;
  image_path_base: string;
  rarity: string;
  weapon_type: string;
  is_ex_costume: boolean;
  character: {
    character_id: number;
    slug: string;
    name: string;
    image_path: string;
  };
}

function EventCostumes({ id }: { id: number }) {
  const { data: costumes, isLoading } = useRegionSWR<EventCostume[]>(
    `/api/event/costumes/${id}`,
  );

  return (
    <>
      {!isLoading && costumes?.length > 0 && (
        <div className="grid grid-cols-3 md:grid-cols-5 gap-x-4 bg-grey-dark border border-beige/30 border-t-0 p-4 transition-transform ease-out-cubic transform group-hover:-translate-y-1">
          <div className="col-span-5">
            <h3 className="text-xl text-beige mb-2">
              Obtainable costume{costumes.length > 1 ? "s" : ""}
            </h3>
          </div>

          {costumes.map((costume) => (
            <CostumeThumbnailPin costume={costume} key={costume.costume_id} />
          ))}
        </div>
      )}
    </>
  );
}
