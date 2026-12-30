"use client";

import classNames from "classnames";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { NAVIGATION } from "config/constants";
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
  const [logoData, setLogoData] = useState<object | null>(null);
  const [isLogoLoaded, setIsLogoLoaded] = useState(false);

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
  }, [pathname]);

  function handleNavToggle() {
    setIsNavOpened((prev) => !prev);
  }

  return (
    <>
      <div className="absolute xl:fixed right-0 left-0 top-0 mx-auto z-menu hidden xl:block">
        <div className="relative py-2 bg-grey-lighter text-beige w-full border-b border-beige-inactive/20">
          <div className="container flex items-center">
            <div className="flex flex-nowrap gap-x-1 items-center flex-1 justify-between">
          <span className="text-xs text-beige/50 uppercase tracking-wider px-2 py-1 select-none">Story</span>
          <a
            href="https://nier.fandom.com/wiki/NieR_Reincarnation"
            className="group flex items-center gap-x-1 text-xs px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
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
            className="group flex items-center gap-x-1 text-xs px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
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
            className="group flex items-center gap-x-1 text-xs px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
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
            className="group flex items-center gap-x-1 text-xs px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            BillyCool <FaYoutube className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
          </a>
          <a
            href="https://www.youtube.com/@naotohex/videos"
            className="group flex items-center gap-x-1 text-xs px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
          >
            Naoto Hex <FaYoutube className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
          </a>
          <span className="text-xs text-beige/50 uppercase tracking-wider px-2 py-1 ml-1 select-none">Playing the Game</span>
          <a
            href="https://lunar-tear.com/"
            className="group flex items-center gap-x-1 text-xs px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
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
            className="group flex items-center gap-x-1 text-xs px-2 py-1 rounded-md hover:bg-beige/10 hover:text-beige-active transition-colors duration-200"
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

      <header className="container relative">
        <div className="flex justify-between items-center flex-wrap gap-y-8 mt-4 xl:mt-16 mb-12">
          <Link
            href="/"
            passHref={true}
            className="flex items-center relative group"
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
                  animationData={logoData}
                  play={isAnimating}
                  goTo={animationPosition}
                  speed={0.7}
                  onLoad={() => setIsLogoLoaded(true)}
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
              aria-label="Toggle navigation menu"
              className={classNames(
                "transform active:scale-90 transition-transform ease-out-cubic w-[55px] h-[36px] shrink-0",
                isNavOpened ? "scale-90" : "scale-100",
              )}
            >
              <SVG src="/decorations/menu.svg" width={55} height={36} />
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
          <h3 className="text-beige text-xl text-center">Story</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:hidden">
          <a
            href="https://nier.fandom.com/wiki/NieR_Reincarnation"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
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
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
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
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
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

        <div className="xl:hidden mt-4 pt-2 border-t border-beige/50">
          <h3 className="text-beige text-xl text-center">Playing the Game</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:hidden">
          <a
            href="https://lunar-tear.com/"
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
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
            className="flex items-center gap-x-1.5 text-sm px-2.5 py-1.5 text-beige hover:text-white transition-colors duration-200"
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
    </>
  );
}
