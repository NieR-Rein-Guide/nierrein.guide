"use client";

import classNames from "classnames";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { NAVIGATION } from "config/constants";
import logoData from "../../lottie/logo.json";
import { useEffect, useState, type JSX } from "react";
import SVG from "react-inlinesvg";
import { FaYoutube } from "react-icons/fa";
import SettingsDropdown from "@components/SettingsDropdown";
import RegionSelect from "@components/RegionSelect";
import { ITEMS } from "@components/DatabaseNavbar";

const Lottie = dynamic(() => import("react-lottie-player"), {
  ssr: false,
});

export default function Header(): JSX.Element {
  const [isNavOpened, setIsNavOpened] = useState(false);
  const pathname = usePathname();
  const defaultAnimationPosition = 18;
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationPosition] = useState(defaultAnimationPosition);

  function start() {
    setIsAnimating(true);
  }

  function done() {
    setIsAnimating(false);
  }

  useEffect(() => {
    const handleNavigation = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest("a");
      if (!anchor || anchor.target === "_blank") return;

      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin === window.location.origin &&
        (url.pathname !== window.location.pathname ||
          url.search !== window.location.search)
      ) {
        start();
      }
    };

    document.addEventListener("click", handleNavigation, { passive: true });
    return () => document.removeEventListener("click", handleNavigation);
  }, []);

  useEffect(() => {
    done();
  }, [pathname]);

  function handleNavToggle() {
    setIsNavOpened(!isNavOpened);
  }

  return (
    <>
      <div className="absolute xl:fixed right-0 left-0 top-0 mx-auto z-menu hidden xl:block">
        <div className="relative flex flex-wrap gap-x-1 gap-y-1 justify-start md:justify-center items-center px-4 py-2 bg-grey-lighter text-beige w-full border-b border-beige-inactive/20">
          <div className="contents">
          <a
            href="https://nier.fandom.com/wiki/NieR_Reincarnation"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=nier.fandom.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
            />
            NieR Wiki
          </a>
          <a
            href="https://accords-library.com/"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=accords-library.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
            />
            Accord's Library
          </a>
          <a
            href="https://reinlibrary.neocities.org/"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=reinlibrary.neocities.org&sz=32"
              alt=""
              className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
            />
            Re[in] Library
          </a>
          <a
            href="https://nierrein.com/"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=nierrein.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
            />
            nierrein.com
          </a>
          <a
            href="https://lunar-tear.com/"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=lunar-tear.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
            />
            Lunar Tear
          </a>
          <a
            href="https://veritr1x.github.io/bunker/"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            <img
              src="data:image/png;base64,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"
              alt=""
              className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
            />
            Bunker
          </a>
          <a
            href="https://www.youtube.com/@BillyCoolGR/featured"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            BillyCool <FaYoutube className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
          </a>
          <a
            href="https://www.youtube.com/@naotohex/videos"
            className="group flex items-center gap-x-1.5 text-xs md:text-sm px-2.5 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            Naoto Hex <FaYoutube className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
          </a>
          </div>

          <div className="hidden xl:flex xl:absolute xl:right-4 xl:top-1/2 xl:-translate-y-1/2 xl:items-center xl:gap-x-1">
            <RegionSelect />
            <SettingsDropdown />
          </div>
        </div>
      </div>

      <header className="container relative">
        <div className="flex justify-between items-center flex-wrap gap-y-8 mt-4 xl:mt-16 mb-12">
          <Link
            href="/"
            passHref={true}
            className="flex items-center relative group"
            onMouseEnter={start}
            onMouseLeave={done}
          >
            <span className="inline-block h-16 w-16 transform scale-100 group-hover:scale-110 transition-transform ease-out-cubic">
              <Lottie
                animationData={logoData}
                play={isAnimating}
                goTo={animationPosition}
                speed={0.7}
                className="h-16 w-16"
              />
            </span>
            <h1 className="text-3xl z-10 drop-shadow-xl mt-2 hidden lg:inline-block lg:mt-4">
              NieR Re[in]
              <p className="inline-flex items-center lg:flex gap-2">Guide</p>
            </h1>
          </Link>

          <nav className="hidden xl:block nav justify-center items-center w-full nav-is-closed xl:w-auto inset-0 relative transform">
            <div className="overflow-hidden h-full w-full pointer-events-auto">
              <div className="flex justify-end mb-11 xl:hidden">
                <button
                  onClick={handleNavToggle}
                  className="mt-4 mr-4 xl:hidden"
                >
                  <SVG src="/decorations/menu-close.svg" />
                </button>
              </div>
              <ul className="grid gap-y-8 grid-cols-5 mx-0">
                {NAVIGATION.map((nav) => (
                  <li key={nav.label} className="nav-item flex justify-center">
                    <Link
                      href={nav.href}
                      passHref={true}
                      className={classNames(
                        "flex flex-col items-center justify-center",
                        pathname === nav.href ? "active" : null,
                        pathname !== nav.href ? "inactive" : null,
                      )}
                    >
                      <div className="h-16 w-16 md:h-20 md:w-20 lg:h-24 lg:w-24 xl:h-16 xl:w-16">
                        <Image
                          height={94}
                          width={94}
                          src={nav.icon}
                          alt={`${nav.label} icon`}
                        />
                      </div>
                      <span className="text-lg mt-2 text-center font-display xl:text-xl xl:w-28">
                        {nav.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="flex gap-x-2 items-center xl:hidden">
            <SettingsDropdown
              iconSize={22}
              triggerClassName="mr-2 p-2"
            />
            <button
              onClick={handleNavToggle}
              className={classNames(
                "transform active:scale-90 transition-transform ease-out-cubic",
                isNavOpened ? "scale-90" : "scale-100",
              )}
            >
              <SVG src="/decorations/menu.svg" />
            </button>
          </div>
        </div>
      </header>

      <nav
        className={classNames(
          "xl:flex flex-col gap-y-3 xl:flex-row justify-center gap-x-6 w-full relative bg-grey-dark border-y py-4 border-beige/50 -mt-8 xl:mt-0 mb-16 transition ease-out-cubic transform origin-top xl:scale-y-100 xl:max-h-full px-4 xl:px-0",
          isNavOpened ? "flex" : "hidden",
        )}
      >
        <div className="grid grid-cols-3 gap-4 xl:hidden">
          {NAVIGATION.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={classNames(
                "group flex gap-x-2 items-center transition ease-out-cubic hover:text-white",
                pathname === item.href
                  ? "text-white pointer-events-none"
                  : "text-beige",
              )}
            >
              <Image
                className={classNames(
                  "transition ease-out-cubic group-hover:opacity-100",
                  pathname === item.href ? "opacity-100" : "opacity-50",
                )}
                height={32}
                width={32}
                src={item.icon}
                alt={`${item.label} icon`}
              />
              <span className="text-lg text-center font-display xl:text-xl">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
        <div className="xl:hidden mt-4 pt-2 border-t border-beige/50">
          <h3 className="text-beige text-xl text-center">Database</h3>
        </div>
        {ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={classNames(
              "group flex gap-x-2 items-center transition ease-out-cubic hover:text-white",
              pathname === item.href
                ? "text-white pointer-events-none"
                : "text-beige",
            )}
          >
            <Image
              className={classNames(
                "transition ease-out-cubic group-hover:opacity-100",
                pathname === item.href ? "opacity-100" : "opacity-50",
              )}
              height={28}
              width={28}
              src={item.icon}
              alt={`${item.label} icon`}
            />
            <span className="text-lg text-center font-display xl:text-xl">
              {item.label}
            </span>
          </Link>
        ))}

        <div className="xl:hidden mt-4 pt-2 border-t border-beige/50">
          <h3 className="text-beige text-xl text-center">Links</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:hidden">
          <a
            href="https://nier.fandom.com/wiki/NieR_Reincarnation"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=nier.fandom.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            NieR Wiki
          </a>
          <a
            href="https://accords-library.com/"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=accords-library.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            Accord's Library
          </a>
          <a
            href="https://reinlibrary.neocities.org/"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=reinlibrary.neocities.org&sz=32"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            Re[in] Library
          </a>
          <a
            href="https://nierrein.com/"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=nierrein.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            nierrein.com
          </a>
          <a
            href="https://lunar-tear.com/"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=lunar-tear.com&sz=32"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            Lunar Tear
          </a>
          <a
            href="https://veritr1x.github.io/bunker/"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <img
              src="https://www.google.com/s2/favicons?domain=veritr1x.github.io&sz=32"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            Bunker
          </a>
          <a
            href="https://www.youtube.com/@BillyCoolGR/featured"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <FaYoutube className="w-4 h-4 opacity-70" /> BillyCool
          </a>
          <a
            href="https://www.youtube.com/@naotohex/videos"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
          >
            <FaYoutube className="w-4 h-4 opacity-70" /> Naoto Hex
          </a>
        </div>
      </nav>
    </>
  );
}
