import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Link from "next/link";
import Image from "next/image";
import classNames from "classnames";
import { notification } from "@generated/prisma-nrg/client";

const NOTICE_THUMBNAILS = {
  maintenance: "/images/notices/maintenance.png",
  update: "/images/notices/version_update.png",
  story: "/images/notices/goodbye.png",
  default: "/images/mama-direct.png",
};

export function getThumbnailPath(notification: notification): string {
  if (notification.information_type === "Update") {
    return NOTICE_THUMBNAILS.update;
  }
  if (notification.information_type === "Issue") {
    return NOTICE_THUMBNAILS.maintenance;
  }

  if (notification.title.includes("Story Completion")) {
    return NOTICE_THUMBNAILS.story;
  }

  return NOTICE_THUMBNAILS.default;
}

function getThumbnailDimensions(notification: notification) {
  return getThumbnailPath(notification) === NOTICE_THUMBNAILS.default
    ? { width: 128, height: 128 }
    : { width: 218, height: 110 };
}

export default function NewNotices({ notifications }) {
  return (
    <>
      <div className="hidden lg:block pb-0 swiper--notices overflow-hidden relative lg:pb-16 lg:min-h-[11rem]">
        <Swiper
          modules={[A11y, Pagination, Navigation]}
          slidesPerView={5}
          pagination={{ clickable: true }}
          navigation
          className="cursor-move"
        >
          {notifications.map((notification) => (
            <SwiperSlide key={notification.notification_id}>
              <div className="relative flex items-center justify-center h-28 w-52 bg-grey-dark border border-beige/50">
                {(notification.thumbnail_path && (
                  <Image
                    className={classNames(
                      "object-contain max-h-full max-w-full mt-4 mb-2 md:mt-0 md:mb-0",
                      getThumbnailPath(notification) === NOTICE_THUMBNAILS.default && "opacity-50",
                    )}
                    loading="lazy"
                    src={getThumbnailPath(notification)}
                    alt={notification.title}
                    {...getThumbnailDimensions(notification)}
                    sizes="208px"
                  />
                )) || (
                  <h3 className="text-2xl text-center line-clamp-3">
                    {notification.title}
                  </h3>
                )}
                <Link
                  href={`/notice/${notification.notification_id}`}
                  passHref
                  className="absolute inset-0 z-10"
                >
                  <span className="sr-only">See notice</span>
                </Link>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div className="grid grid-cols-2 gap-x-2 pt-4 lg:hidden">
        {[...notifications].splice(0, 8).map((notification) => (
          <div
            key={notification.notification_id}
            className={classNames(
              "relative flex min-h-28 items-center justify-center bg-grey-dark",
              notification.thumbnail_path
                ? ""
                : "border border-beige/50",
            )}
          >
            {(notification.thumbnail_path && (
              <Image
                className={classNames(
                  "object-contain max-h-full max-w-full mt-4 mb-2 md:mt-0 md:mb-0",
                  getThumbnailPath(notification) === NOTICE_THUMBNAILS.default && "opacity-50",
                )}
                loading="lazy"
                src={getThumbnailPath(notification)}
                alt={notification.title}
                {...getThumbnailDimensions(notification)}
                sizes="(max-width: 1023px) 50vw, 208px"
              />
            )) || (
              <h3 className="text-center line-clamp-3">{notification.title}</h3>
            )}
            <Link
              href={`/notice/${notification.notification_id}`}
              passHref
              className="absolute inset-0 z-10"
            >
              <span className="sr-only">See notice</span>
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
