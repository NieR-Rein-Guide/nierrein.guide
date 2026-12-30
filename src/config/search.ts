export const SEARCH_INDEX_UID = "content";

export const SEARCH_ENDPOINT =
  process.env.NEXT_PUBLIC_SEARCH_ENDPOINT ?? "https://search.nierrein.guide";
export const SEARCH_TOKEN = process.env.NEXT_PUBLIC_SEARCH_TOKEN ?? "";
export const SEARCH_CONFIGURED = Boolean(SEARCH_ENDPOINT && SEARCH_TOKEN);

export type SearchRegion = "GLOBAL" | "JP";

export interface SearchDocument {
  id: string;
  type: SearchContentType;
  title: string;
  description?: string;
  subtitle?: string;
  url: string;
  image?: string;
  regions: SearchRegion[];
  releaseTime?: number;
  attribute?: string;
  rarity?: string;
  weaponType?: string;
  imagePath?: string;
  isDark?: boolean;
}

export const SEARCH_CONTENT_TYPES = [
  { type: "costume", label: "Costumes" },
  { type: "character", label: "Characters" },
  { type: "weapon", label: "Weapons" },
  { type: "costume-ability", label: "Costume abilities" },
  { type: "weapon-ability", label: "Weapon abilities" },
  { type: "memoir", label: "Memoirs" },
  { type: "emblem", label: "Emblems" },
  { type: "debris", label: "Debris" },
  { type: "companion", label: "Companions" },
  { type: "event", label: "Events" },
  { type: "guide", label: "Guides" },
  { type: "story", label: "Stories" },
  { type: "notice", label: "Notices" },
  { type: "loadout", label: "Loadouts" },
  { type: "tierlist", label: "Tier lists" },
  { type: "faq", label: "FAQ" },
] as const;

export type SearchContentType = (typeof SEARCH_CONTENT_TYPES)[number]["type"];
