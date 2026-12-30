"use client";

import classNames from "classnames";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { NAVIGATION } from "config/constants";
import { useEffect, useRef, useState, type JSX } from "react";
import type { AnimationItem } from "lottie-web";
import SVG from "react-inlinesvg";
import { FaYoutube } from "react-icons/fa";
import SettingsDropdown from "@components/SettingsDropdown";
import RegionSelect from "@components/RegionSelect";
import { ITEMS } from "@components/DatabaseNavbar";
import { SEARCH_CONFIGURED } from "@config/search";
import { trackEvent, umamiClick } from "@utils/umami";
import { useReducedMotion } from "@utils/useReducedMotion";

const Lottie = dynamic(() => import("react-lottie-player"), {
  ssr: false,
});

const SearchModal = dynamic(() => import("@components/SearchModal"), {
  ssr: false,
});

export default function Header(): JSX.Element {
  const [isNavOpened, setIsNavOpened] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const pathname = usePathname();
  const defaultAnimationPosition = 18;
  const [isAnimating, setIsAnimating] = useState(false);
  const lottieRef = useRef<AnimationItem | undefined>(undefined);
  const [logoData, setLogoData] = useState<object | null>(null);
  const [isLogoLoaded, setIsLogoLoaded] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/.test(navigator.platform));
  }, []);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 8);
          ticking = false;
        });
        ticking = true;
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    fetch("/lottie/logo.json")
      .then((res) => res.json())
      .then((data) => setLogoData(data))
      .catch(() => {});
  }, []);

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
    setIsNavOpened(false);
  }, [pathname]);

  useEffect(() => {
    if (isNavOpened) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isNavOpened]);

  function handleNavToggle() {
    setIsNavOpened((prev) => !prev);
  }

  return (
    <>
      <div
        className="absolute xl:fixed right-0 left-0 top-0 mx-auto z-menu hidden xl:block"
        style={{ right: "var(--scrollbar-compensation, 0px)" }}
      >
        <div className="relative py-2 bg-grey-lighter text-beige w-full border-b border-beige-inactive/20">
          <div className="container flex items-center">
            <div className="flex flex-nowrap gap-x-1 items-center flex-1">
              <a
                href="https://nier.fandom.com/wiki/NieR_Reincarnation"
                className={classNames(
                  "group flex items-center gap-x-1 text-base px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200 active:scale-[0.97] active:opacity-80",
                  umamiClick("external-link-nier-wiki"),
                )}
              >
                <img
                  src="/icons/favicon-nier-wiki.png"
                  alt=""
                  className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                />
                NieR Wiki
              </a>
              <a
                href="https://reinlibrary.neocities.org/"
                className={classNames(
                  "group flex items-center gap-x-1 text-base px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200 active:scale-[0.97] active:opacity-80",
                  umamiClick("external-link-rein-library"),
                )}
              >
                <img
                  src="/icons/favicon-reinlibrary.png"
                  alt=""
                  className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                />
                Re[in] Library
              </a>
              <a
                href="https://nierrein.com/"
                className={classNames(
                  "group flex items-center gap-x-1 text-base px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200 active:scale-[0.97] active:opacity-80",
                  umamiClick("external-link-nierrein-com"),
                )}
              >
                <img
                  src="/icons/favicon-nierrein.png"
                  alt=""
                  className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                />
                nierrein.com
              </a>
              <a
                href="https://www.youtube.com/@BillyCoolGR/featured"
                className={classNames(
                  "group flex items-center gap-x-1 text-base px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200 active:scale-[0.97] active:opacity-80",
                  umamiClick("external-link-youtube-billycool"),
                )}
              >
                <FaYoutube className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
                BillyCool
              </a>
              <a
                href="https://www.youtube.com/@naotohex/videos"
                className={classNames(
                  "group flex items-center gap-x-1 text-base px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200 active:scale-[0.97] active:opacity-80",
                  umamiClick("external-link-youtube-naotohex"),
                )}
              >
                <FaYoutube className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
                Naoto Hex
              </a>
              <a
                href="https://lunar-tear.com/"
                className={classNames(
                  "group flex items-center gap-x-1 text-base px-2 py-1 ml-3 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200 active:scale-[0.97] active:opacity-80 relative before:absolute before:left-[-8px] before:top-[-8px] before:bottom-[-8px] before:w-0 before:border-l before:border-beige-inactive/20 before:content-['']", 
                  umamiClick("external-link-lunar-tear"),
                )}
              >
                <img
                  src="/icons/favicon-lunar-tear.png"
                  alt=""
                  className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                />
                Lunar Tear
              </a>
              <a
                href="https://veritr1x.github.io/bunker/"
                className={classNames(
                  "group flex items-center gap-x-1 text-base px-2 py-1 ml-3 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200 active:scale-[0.97] active:opacity-80",
                  umamiClick("external-link-bunker"),
                )}
              >
                <img
                  src="/icons/bunker.png"
                  alt=""
                  className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                />
                Bunker
              </a>
            </div>

            <div className="flex items-center gap-x-1 ml-2 shrink-0">
              <RegionSelect />
              <SettingsDropdown />
            </div>
          </div>
        </div>
      </div>

      <header className="container sticky top-0 xl:relative z-[9999] xl:z-50">
        <div
          className={classNames(
            "absolute inset-0 bg-grey-dark border-b border-beige/30 pointer-events-none xl:hidden",
            reducedMotion ? "" : "transition-opacity duration-200",
            isScrolled ? "opacity-100" : "opacity-0",
          )}
          aria-hidden="true"
        />
        <div className="relative flex justify-between items-center flex-wrap gap-y-8 py-2 xl:py-0 xl:mt-16 xl:mb-12">
          <Link
            href="/"
            passHref={true}
            className={classNames(
              "flex items-center relative group active:scale-[0.97] transition-transform duration-150",
              umamiClick("nav-logo-home"),
            )}
            onMouseEnter={start}
            onMouseLeave={done}
          >
            <span className="relative inline-block h-16 w-16 transform scale-100 group-hover:scale-110 transition-transform ease-out-cubic">
              <Image
                src="/logo-256.png"
                alt=""
                width={64}
                height={64}
                loading="eager"
                fetchPriority="high"
                className={classNames(
                  "h-16 w-16 transition-opacity duration-200",
                  isLogoLoaded ? "opacity-0" : "opacity-100",
                )}
              />
              {logoData && (
                <Lottie
                  ref={lottieRef}
                  animationData={logoData}
                  play={isAnimating}
                  speed={0.7}
                  onLoad={() => {
                    lottieRef.current?.goToAndStop(defaultAnimationPosition, true);
                    setIsLogoLoaded(true);
                  }}
                  aria-hidden="true"
                  className={classNames(
                    "absolute inset-0 h-16 w-16 transition-opacity duration-200",
                    isLogoLoaded ? "opacity-100" : "opacity-0",
                  )}
                />
              )}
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
              <ul
                className={classNames(
                  "grid gap-y-8 mx-0",
                  SEARCH_CONFIGURED ? "grid-cols-6" : "grid-cols-5",
                )}
              >
                {NAVIGATION.map((nav) => (
                  <li key={nav.label} className="nav-item flex justify-center">
                    <Link
                      href={nav.href}
                      passHref={true}
                      className={classNames(
                        "flex flex-col items-center justify-center active:scale-[0.97] transition-transform duration-150",
                        pathname === nav.href ? "active" : null,
                        pathname !== nav.href ? "inactive" : null,
                        umamiClick(
                          `nav-desktop-${nav.label.toLowerCase().replace(/\s+/g, "-")}`,
                        ),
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
                {SEARCH_CONFIGURED && (
                  <li className="nav-item flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("search-open", { source: "desktop-nav" });
                        setIsSearchOpen(true);
                      }}
                      aria-label="Search"
                      className="flex flex-col items-center justify-center inactive active:scale-[0.97] transition-transform duration-150"
                    >
                      <div className="h-16 w-16 md:h-20 md:w-20 lg:h-24 lg:w-24 xl:h-16 xl:w-16">
                        <Image
                          height={94}
                          width={94}
                          src="/icons/search.png"
                          alt="Search icon"
                        />
                      </div>
                      <span className="mt-2 inline-flex items-center gap-x-1">
                        <kbd className="rounded border border-beige/20 bg-beige/5 px-1.5 py-0.5 text-[10px] text-beige/60 font-sans">
                          {isMac ? "⌘" : "Ctrl"}
                        </kbd>
                        <kbd className="rounded border border-beige/20 bg-beige/5 px-1.5 py-0.5 text-xs text-beige/60 font-sans">
                          K
                        </kbd>
                      </span>
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </nav>

          <div className="flex gap-x-2 items-center xl:hidden">
            <SettingsDropdown iconSize={22} triggerClassName="mr-2 p-2" />
            <button
              onClick={() => {
                trackEvent("nav-mobile-toggle", { opened: !isNavOpened });
                handleNavToggle();
              }}
              aria-label="Toggle navigation menu"
              className={classNames(
                "transform active:scale-90 transition-transform ease-out-cubic w-[55px] h-[36px] shrink-0",
                isNavOpened ? "scale-90" : "scale-100",
              )}
            >
              <SVG
                src={isNavOpened ? "/decorations/menu-close.svg" : "/decorations/menu.svg"}
                width={55}
                height={36}
              />
            </button>
          </div>
        </div>
      </header>

      <div className="h-8 xl:hidden" aria-hidden="true" />

      <nav
        className={classNames(
          "xl:flex flex-col gap-y-3 xl:flex-row justify-start xl:justify-center gap-x-6 w-full bg-grey-dark border-beige/50 fixed inset-0 z-[9998] overflow-y-auto [-webkit-overflow-scrolling:touch] [overscroll-behavior:contain] pt-[88px] pb-4 px-4 xl:overflow-visible xl:relative xl:inset-auto xl:z-auto xl:border-y xl:py-4 xl:px-0 xl:mt-0 xl:mb-16 transition ease-out-cubic",
          isNavOpened ? "flex" : "hidden",
        )}
      >
        <div className="grid grid-cols-3 gap-4 xl:hidden">
          {NAVIGATION.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={classNames(
                "group flex gap-x-2 items-center transition ease-out-cubic hover:text-white active:scale-[0.97] active:opacity-80 active:text-white duration-150",
                pathname === item.href
                  ? "text-white pointer-events-none"
                  : "text-beige",
                umamiClick(
                  `nav-mobile-${item.label.toLowerCase().replace(/\s+/g, "-")}`,
                ),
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
          {SEARCH_CONFIGURED && (
            <button
              type="button"
              onClick={() => {
                trackEvent("search-open", { source: "mobile-nav" });
                setIsNavOpened(false);
                setIsSearchOpen(true);
              }}
              aria-label="Search"
              className="group flex gap-x-2 items-center transition ease-out-cubic hover:text-white text-beige active:scale-[0.97] active:opacity-80 active:text-white duration-150"
            >
              <Image
                className="transition ease-out-cubic opacity-50 group-hover:opacity-100"
                height={32}
                width={32}
                src="/icons/search.png"
                alt="Search icon"
              />
              <span className="text-lg text-center font-display xl:text-xl">
                Search
              </span>
            </button>
          )}
        </div>
        <div className="xl:hidden mt-4 pt-2 border-t border-beige/50">
          <h3 className="text-beige text-xl text-center">Database</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 xl:contents">
          {ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={classNames(
                "group flex gap-x-2 items-center transition ease-out-cubic hover:text-white active:scale-[0.97] active:opacity-80 active:text-white duration-150",
                pathname === item.href
                  ? "text-white pointer-events-none"
                  : "text-beige",
                umamiClick(
                  `nav-database-${item.label.toLowerCase().replace(/\s+/g, "-")}`,
                ),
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
        </div>

        <div className="xl:hidden mt-4 pt-2 border-t border-beige/50">
          <h3 className="text-beige text-xl text-center">Community Links</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:hidden">
          <a
            href="https://nier.fandom.com/wiki/NieR_Reincarnation"
            className={classNames(
              "flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white active:text-white transition-colors duration-200 active:scale-[0.97] active:opacity-80",
              umamiClick("external-link-mobile-nier-wiki"),
            )}
          >
            <img
              src="/icons/favicon-nier-wiki.png"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            NieR Wiki
          </a>
          <a
            href="https://reinlibrary.neocities.org/"
            className={classNames(
              "flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white active:text-white transition-colors duration-200 active:scale-[0.97] active:opacity-80",
              umamiClick("external-link-mobile-rein-library"),
            )}
          >
            <img
              src="/icons/favicon-reinlibrary.png"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            Re[in] Library
          </a>
          <a
            href="https://nierrein.com/"
            className={classNames(
              "flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white active:text-white transition-colors duration-200 active:scale-[0.97] active:opacity-80",
              umamiClick("external-link-mobile-nierrein-com"),
            )}
          >
            <img
              src="/icons/favicon-nierrein.png"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            nierrein.com
          </a>
          <a
            href="https://www.youtube.com/@BillyCoolGR/featured"
            className={classNames(
              "flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white active:text-white transition-colors duration-200 active:scale-[0.97] active:opacity-80",
              umamiClick("external-link-mobile-youtube-billycool"),
            )}
          >
            <FaYoutube className="w-4 h-4 opacity-70" /> BillyCool
          </a>
          <a
            href="https://www.youtube.com/@naotohex/videos"
            className={classNames(
              "flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white active:text-white transition-colors duration-200 active:scale-[0.97] active:opacity-80",
              umamiClick("external-link-mobile-youtube-naotohex"),
            )}
          >
            <FaYoutube className="w-4 h-4 opacity-70" /> Naoto Hex
          </a>
          <a
            href="https://lunar-tear.com/"
            className={classNames(
              "flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white active:text-white transition-colors duration-200 active:scale-[0.97] active:opacity-80",
              umamiClick("external-link-mobile-lunar-tear"),
            )}
          >
            <img
              src="/icons/favicon-lunar-tear.png"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            Lunar Tear
          </a>
          <a
            href="https://veritr1x.github.io/bunker/"
            className={classNames(
              "flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white active:text-white transition-colors duration-200 active:scale-[0.97] active:opacity-80",
              umamiClick("external-link-mobile-bunker"),
            )}
          >
            <img
              src="/icons/favicon-bunker.png"
              alt=""
              className="w-4 h-4 opacity-70"
            />
            Bunker
          </a>
        </div>
      </nav>

      {SEARCH_CONFIGURED && (
        <SearchModal open={isSearchOpen} onOpenChange={setIsSearchOpen} />
      )}
    </>
  );
}
