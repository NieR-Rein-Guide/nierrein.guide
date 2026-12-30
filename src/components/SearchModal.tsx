"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import classNames from "classnames";
import { FiSearch, FiX } from "react-icons/fi";
import { Meilisearch } from "meilisearch";
import { useSettingsStore } from "@store/settings";
import CostumeThumbnail from "@components/CostumeThumbnail";
import WeaponThumbnail from "@components/WeaponThumbnail";
import Element from "@components/Element";
import Star from "@components/decorations/Star";
import RARITY from "@utils/rarity";
import weaponsIcons from "@utils/weaponsIcons";
import {
  SEARCH_CONFIGURED,
  SEARCH_CONTENT_TYPES,
  SEARCH_ENDPOINT,
  SEARCH_INDEX_UID,
  SEARCH_TOKEN,
  type SearchDocument,
} from "@config/search";
import { trackEvent } from "@utils/umami";

const TYPE_LABELS: Record<string, string> = Object.fromEntries(
  SEARCH_CONTENT_TYPES.map((contentType) => [contentType.type, contentType.label]),
);
const TYPE_ORDER = SEARCH_CONTENT_TYPES.map((contentType) => contentType.type);
const MAX_PER_GROUP = 5;
const RESULT_LIMIT = 30;

const STAR_RARITY: Record<string, number> = { NORMAL: 1, ...RARITY };

let client: Meilisearch | null = null;

function getClient(): Meilisearch {
  if (!client) {
    client = new Meilisearch({ host: SEARCH_ENDPOINT, apiKey: SEARCH_TOKEN });
  }
  return client;
}

async function searchContent(
  query: string,
  region: string,
): Promise<SearchDocument[]> {
  const response = await getClient()
    .index(SEARCH_INDEX_UID)
    .search(query, {
      filter: `regions = "${region}"`,
      limit: RESULT_LIMIT,
      attributesToRetrieve: [
        "id",
        "type",
        "title",
        "subtitle",
        "url",
        "image",
        "attribute",
        "rarity",
        "weaponType",
        "imagePath",
        "isDark",
      ],
    });
  return response.hits as unknown as SearchDocument[];
}

export default function SearchModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}): JSX.Element | null {
  const router = useRouter();
  const region = useSettingsStore((state) => state.region);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchDocument[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!SEARCH_CONFIGURED) return;
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === "Escape" && open) {
        onOpenChange(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHits([]);
    setStatus("idle");
    setActiveIndex(0);
    inputRef.current?.focus();

    const root = document.documentElement;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const previousCompensation = root.style.getPropertyValue(
      "--scrollbar-compensation",
    );

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      root.style.setProperty(
        "--scrollbar-compensation",
        `${scrollbarWidth}px`,
      );
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      if (previousCompensation) {
        root.style.setProperty(
          "--scrollbar-compensation",
          previousCompensation,
        );
      } else {
        root.style.removeProperty("--scrollbar-compensation");
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || !query.trim()) {
      setHits([]);
      setStatus("idle");
      return;
    }
    setStatus("loading");
    let cancelled = false;
    const timeout = setTimeout(() => {
      const trimmed = query.trim();
      trackEvent("search-query", { query: trimmed, region });
      searchContent(trimmed, region)
        .then((results) => {
          if (cancelled) return;
          setHits(results);
          setActiveIndex(0);
          setStatus("idle");
          trackEvent("search-results", {
            query: trimmed,
            region,
            count: results.length,
          });
        })
        .catch(() => {
          if (!cancelled) setStatus("error");
        });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [query, region, open]);

  const flatHits = useMemo(() => {
    const byType = new Map<string, SearchDocument[]>();
    for (const hit of hits) {
      const list = byType.get(hit.type) ?? [];
      list.push(hit);
      byType.set(hit.type, list);
    }
    return TYPE_ORDER.filter((type) => byType.has(type)).flatMap((type) =>
      (byType.get(type) ?? []).slice(0, MAX_PER_GROUP),
    );
  }, [hits]);

  const groups = useMemo(() => {
    const byType = new Map<
      string,
      { doc: SearchDocument; index: number }[]
    >();
    flatHits.forEach((doc, index) => {
      const list = byType.get(doc.type) ?? [];
      list.push({ doc, index });
      byType.set(doc.type, list);
    });
    return TYPE_ORDER.filter((type) => byType.has(type)).map((type) => ({
      type,
      label: TYPE_LABELS[type] ?? type,
      items: byType.get(type) ?? [],
    }));
  }, [flatHits]);

  useEffect(() => {
    if (activeIndex < 0 || activeIndex >= flatHits.length) return;
    document
      .getElementById(`search-result-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, flatHits]);

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, flatHits.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && flatHits[activeIndex]) {
      event.preventDefault();
      const doc = flatHits[activeIndex];
      trackEvent("search-result-click", {
        type: doc.type,
        title: doc.title,
        query: query.trim(),
        method: "keyboard",
      });
      router.push(doc.url);
      onOpenChange(false);
    }
  }

  if (!SEARCH_CONFIGURED || !open) return null;

  const trimmedQuery = query.trim();

  return (
    <div
      className="fixed inset-0 z-menu flex items-start justify-center px-4 pt-[12vh]"
      style={{ right: "var(--scrollbar-compensation, 0px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <button
        type="button"
        aria-label="Close search"
        className="absolute inset-0 cursor-default bg-black/70"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-lg border border-beige/50 bg-grey-dark shadow-2xl">
        <div className="flex items-center gap-x-3 border-b border-beige/20 px-4">
          <FiSearch className="h-5 w-5 shrink-0 text-beige/50" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search costumes, weapons, guides..."
            aria-label="Search query"
            className="h-14 w-full bg-transparent text-lg text-beige placeholder:text-beige/40 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear query"
              className="shrink-0 text-beige/50 hover:text-beige"
            >
              <FiX className="h-5 w-5" />
            </button>
          )}
          <kbd className="hidden shrink-0 rounded border border-beige/20 px-1.5 py-0.5 text-[10px] text-beige/40 sm:block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto overscroll-contain p-2">
          {status === "error" && (
            <p className="px-3 py-6 text-center text-beige/60">
              Search is unavailable right now. Please try again later.
            </p>
          )}
          {status === "loading" && flatHits.length === 0 && (
            <p className="px-3 py-6 text-center text-beige/60">Searching...</p>
          )}
          {status === "idle" && trimmedQuery && flatHits.length === 0 && (
            <p className="px-3 py-6 text-center text-beige/60">
              No results for "{trimmedQuery}".
            </p>
          )}
          {!trimmedQuery && (
            <p className="px-3 py-6 text-center text-beige/60">
              Search across costumes, characters, weapons, abilities, memoirs,
              guides, events and more.
            </p>
          )}
          {groups.map((group) => (
            <div key={group.type}>
              <p className="px-2 pb-1 pt-3 text-xs uppercase tracking-wider text-beige/40">
                {group.label}
              </p>
              <ul>
                {group.items.map(({ doc, index }) => (
                  <li key={doc.id}>
                    <Link
                      id={`search-result-${index}`}
                      href={doc.url}
                      onClick={() => {
                        trackEvent("search-result-click", {
                          type: doc.type,
                          title: doc.title,
                          query: trimmedQuery,
                        });
                        onOpenChange(false);
                      }}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={classNames(
                        "flex items-center gap-x-3 rounded-md px-2 py-2 transition-colors",
                        index === activeIndex
                          ? "bg-beige/10 text-white"
                          : "text-beige hover:bg-beige/5",
                      )}
                    >
                      {doc.type === "costume" ? (
                        <CostumeThumbnail
                          src={doc.image}
                          alt={doc.title}
                          rarity={doc.rarity}
                          attribute={doc.attribute}
                          weaponType={doc.weaponType}
                          sizeClasses="min-h-16 min-w-16 h-16 w-16 shrink-0"
                        />
                      ) : doc.type === "weapon" ? (
                        <WeaponThumbnail
                          image_path={doc.imagePath ?? ""}
                          alt={doc.title}
                          rarity={doc.rarity ?? 2}
                          type={doc.weaponType ?? ""}
                          element={doc.attribute ?? ""}
                          isDark={doc.isDark}
                          sizeClasses="min-h-16 min-w-16 h-16 w-16 shrink-0"
                        />
                      ) : doc.image ? (
                        <img
                          src={doc.image}
                          alt=""
                          loading="lazy"
                          className="h-10 w-10 shrink-0 rounded border border-beige/10 bg-grey object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-beige/10 bg-grey">
                          <FiSearch className="h-4 w-4 text-beige/30" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-lg leading-snug">
                          {doc.title}
                        </span>
                        {(doc.subtitle ||
                          doc.attribute ||
                          doc.rarity ||
                          doc.weaponType) && (
                          <span className="mt-0.5 flex items-center gap-x-1.5 font-mono text-xs text-beige/50">
                            {doc.subtitle && (
                              <span className="min-w-0 truncate">
                                {doc.subtitle}
                              </span>
                            )}
                            {doc.weaponType &&
                              doc.type !== "costume" &&
                              doc.type !== "weapon" &&
                              weaponsIcons[
                                doc.weaponType as keyof typeof weaponsIcons
                              ] && (
                                <Image
                                  src={
                                    weaponsIcons[
                                      doc.weaponType as keyof typeof weaponsIcons
                                    ]
                                  }
                                  alt={doc.weaponType}
                                  className="h-4 w-4 shrink-0"
                                />
                              )}
                            {doc.attribute &&
                              doc.type !== "costume" &&
                              doc.type !== "weapon" && (
                              <Element type={doc.attribute} size={14} />
                            )}
                            {doc.rarity && STAR_RARITY[doc.rarity] && (
                              <span className="inline-flex h-4 w-4 shrink-0">
                                <Star rarity={STAR_RARITY[doc.rarity]} />
                              </span>
                            )}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-x-4 border-t border-beige/20 px-4 py-2 text-xs text-beige/40">
          <span>Up/Down to navigate</span>
          <span>Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
