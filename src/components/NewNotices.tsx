import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Link from "next/link";
import Image from "next/image";

const NOTICE_IMAGE = "/images/notices/goodbye.png";
const NOTICE_IMAGE_DIMENSIONS = { width: 218, height: 110 };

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
                <Image
                  className="object-contain max-h-full max-w-full mt-4 mb-2 md:mt-0 md:mb-0"
                  loading="lazy"
                  src={NOTICE_IMAGE}
                  alt={notification.title}
                  {...NOTICE_IMAGE_DIMENSIONS}
                  sizes="208px"
                />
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

      <div className="pt-4 lg:hidden">
        {notifications.slice(0, 1).map((notification) => (
          <div
            key={notification.notification_id}
            className="relative flex min-h-28 items-center justify-center bg-grey-dark w-fit mx-auto"
          >
            <Image
              className="object-contain max-h-full max-w-full mt-4 mb-2 md:mt-0 md:mb-0"
              loading="lazy"
              src={NOTICE_IMAGE}
              alt={notification.title}
              {...NOTICE_IMAGE_DIMENSIONS}
              sizes="100vw"
            />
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
