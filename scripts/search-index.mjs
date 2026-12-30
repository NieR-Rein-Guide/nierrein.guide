#!/usr/bin/env node

import "dotenv/config";
import pg from "pg";
import slug from "slugg";

const INDEX_UID = "content";
const CDN_URL = "https://cdn.nierrein.guide/";
const NOTICE_THUMBNAIL_BASE = "https://web.app.nierreincarnation.com";
const ALL_REGIONS = ["GLOBAL", "JP"];
const BATCH_SIZE = 1000;

const DRY_RUN = process.argv.includes("--dry-run");
const ENDPOINT =
  process.env.NEXT_PUBLIC_SEARCH_ENDPOINT || "https://search.nierrein.guide";
const ADMIN_KEY = process.env.MEILISEARCH_ADMIN_KEY;

function makePool(connectionString, name) {
  if (!connectionString) {
    console.warn(`Skipping ${name}: no connection string configured.`);
    return null;
  }
  return new pg.Pool({ connectionString, max: 4 });
}

const pools = {
  dump: makePool(process.env.DATABASE_URL, "GLOBAL dump database"),
  dumpJp: makePool(process.env.DATABASE_URL_JP, "JP dump database"),
  nrg: makePool(process.env.NIERREINGUIDE_DATABASE_URL, "main database"),
};

async function query(pool, text) {
  const result = await pool.query(text);
  return result.rows;
}

function toUnix(value) {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return Math.floor(date.getTime() / 1000);
}

const HTML_TAG_REGEX = /<[^>]*>/g;
const ESCAPED_NEWLINE_REGEX = /\\[rn]/g;
const MARKDOWN_IMAGE_REGEX = /!\[[^\]]*\]\([^)]*\)/g;
const MARKDOWN_LINK_REGEX = /\[([^\]]*)\]\([^)]*\)/g;
const MARKDOWN_SYMBOL_REGEX = /[#>*_`~|-]/g;
const WHITESPACE_REGEX = /\s+/g;

function stripText(input, max = 500) {
  if (!input) return undefined;
  const text = String(input)
    .replace(HTML_TAG_REGEX, " ")
    .replace(ESCAPED_NEWLINE_REGEX, " ")
    .replace(MARKDOWN_IMAGE_REGEX, " ")
    .replace(MARKDOWN_LINK_REGEX, "$1")
    .replace(MARKDOWN_SYMBOL_REGEX, " ")
    .replace(WHITESPACE_REGEX, " ")
    .trim();
  if (!text) return undefined;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function slugOr(value, fallback) {
  return value || slug(fallback ?? "") || undefined;
}

async function buildDumpDocuments(pool, region) {
  const docs = [];
  const tag = (type, id) => `${type}-${region}-${id}`;

  const characters = await query(
    pool,
    `SELECT character_id, slug, name, image_path FROM character`,
  );
  for (const row of characters) {
    if (!row.name) continue;
    docs.push({
      id: tag("character", row.character_id),
      type: "character",
      title: row.name,
      subtitle: "Character",
      url: `/characters/${slugOr(row.slug, row.name)}`,
      image: row.image_path ? `${CDN_URL}${row.image_path}` : undefined,
      regions: [region],
    });
  }

  const costumes = await query(
    pool,
    `SELECT c.costume_id, c.slug, c.title, c.description, c.image_path_base,
            c.release_time, c.attribute, c.rarity, c.weapon_type,
            ch.slug AS character_slug, ch.name AS character_name
     FROM costume c
     JOIN character ch ON ch.character_id = c.character_id`,
  );
  for (const row of costumes) {
    const title = row.title ?? row.character_name;
    if (!title) continue;
    docs.push({
      id: tag("costume", row.costume_id),
      type: "costume",
      title,
      subtitle: row.character_name ?? undefined,
      attribute: row.attribute ?? undefined,
      rarity: row.rarity ?? undefined,
      weaponType: row.weapon_type ?? undefined,
      description: stripText(row.description, 300),
      url: `/characters/${slugOr(row.character_slug, row.character_name)}/${slugOr(row.slug, row.title ?? row.character_name)}`,
      image: row.image_path_base
        ? `${CDN_URL}${row.image_path_base}battle.png`
        : undefined,
      regions: [region],
      releaseTime: toUnix(row.release_time),
    });
  }

  const weapons = await query(
    pool,
    `SELECT DISTINCT ON (evolution_group_id)
            weapon_id, slug, name, image_path, weapon_type, attribute, rarity, is_ex_weapon, release_time
     FROM weapon
     ORDER BY evolution_group_id, evolution_order DESC`,
  );
  for (const row of weapons) {
    if (!row.name) continue;
    docs.push({
      id: tag("weapon", row.weapon_id),
      type: "weapon",
      title: row.name,
      attribute: row.attribute ?? undefined,
      rarity: row.rarity ?? undefined,
      weaponType: row.weapon_type ?? undefined,
      imagePath: row.image_path ?? undefined,
      isDark: row.is_ex_weapon ?? undefined,
      url: `/weapons/${slugOr(row.slug, row.name)}`,
      regions: [region],
      releaseTime: toUnix(row.release_time),
    });
  }

  for (const [table, type, basePath, label] of [
    ["costume_ability", "costume-ability", "/ability/costume", "Costume ability"],
    ["weapon_ability", "weapon-ability", "/ability/weapon", "Weapon ability"],
  ]) {
    const abilities = await query(
      pool,
      `SELECT DISTINCT ON (ability_id)
              ability_id, name, description, image_path_base
       FROM ${table}
       ORDER BY ability_id, ability_level DESC`,
    );
    for (const row of abilities) {
      if (!row.name) continue;
      docs.push({
        id: tag(type, row.ability_id),
        type,
        title: row.name,
        subtitle: label,
        description: stripText(row.description, 300),
        url: `${basePath}/${slug(row.name)}-${row.ability_id}`,
        image: row.image_path_base
          ? `${CDN_URL}${row.image_path_base}standard.png`
          : undefined,
        regions: [region],
      });
    }
  }

  const memoirs = await query(
    pool,
    `SELECT m.memoir_id, m.lottery_id, m.name, m.story, m.image_path_base,
            m.rarity, m.release_time, ms.name AS series_name
     FROM memoir m
     LEFT JOIN memoir_series ms ON ms.memoir_series_id = m.series_id`,
  );
  for (const row of memoirs) {
    if (!row.name) continue;
    docs.push({
      id: tag("memoir", `${row.memoir_id}-${row.lottery_id}`),
      type: "memoir",
      title: row.name,
      subtitle: row.series_name ?? undefined,
      rarity: row.rarity ?? undefined,
      description: stripText(row.story, 300),
      url: "/database/memoirs",
      image: row.image_path_base
        ? `${CDN_URL}${row.image_path_base}full.png`
        : undefined,
      regions: [region],
      releaseTime: toUnix(row.release_time),
    });
  }

  const emblems = await query(
    pool,
    `SELECT emblem_id, name, main_message, small_messages FROM emblem`,
  );
  for (const row of emblems) {
    if (!row.name) continue;
    docs.push({
      id: tag("emblem", row.emblem_id),
      type: "emblem",
      title: row.name,
      subtitle: "Emblem",
      description: stripText(
        [row.main_message, row.small_messages].filter(Boolean).join(" "),
        300,
      ),
      url: "/database/emblems",
      image: `${CDN_URL}timeline/costume_emblem/common/texture/costume_emblem_${String(row.emblem_id).padStart(3, "0")}/emblem.png`,
      regions: [region],
    });
  }

  const debris = await query(
    pool,
    `SELECT debris_id, name, description_short, description_long, image_path_base, rarity, release_time
     FROM debris`,
  );
  for (const row of debris) {
    if (!row.name) continue;
    docs.push({
      id: tag("debris", row.debris_id),
      type: "debris",
      title: row.name,
      subtitle: "Debris",
      rarity: row.rarity ?? undefined,
      description: stripText(
        row.description_short ?? row.description_long,
        300,
      ),
      url: "/database/debris",
      image: row.image_path_base
        ? `${CDN_URL}${row.image_path_base}`
        : undefined,
      regions: [region],
      releaseTime: toUnix(row.release_time),
    });
  }

  const companions = await query(
    pool,
    `SELECT companion_id, name, story, image_path_base, attribute, release_time
     FROM companion`,
  );
  for (const row of companions) {
    if (!row.name) continue;
    docs.push({
      id: tag("companion", row.companion_id),
      type: "companion",
      title: row.name,
      subtitle: "Companion",
      attribute: row.attribute ?? undefined,
      description: stripText(row.story, 300),
      url: "/database/companions",
      image: row.image_path_base
        ? `${CDN_URL}${row.image_path_base}full.png`
        : undefined,
      regions: [region],
      releaseTime: toUnix(row.release_time),
    });
  }

  return docs;
}

function joinStoryTexts(stories, cap = 4000) {
  if (!Array.isArray(stories)) return undefined;
  const text = stories
    .map((entry) => entry?.story)
    .filter(Boolean)
    .join(" ");
  return stripText(text, cap);
}

function firstStoryImage(stories) {
  if (!Array.isArray(stories)) return undefined;
  const path = stories.find((entry) => entry?.image_path)?.image_path;
  return path ? `${CDN_URL}${path}` : undefined;
}

async function buildStoryDocuments(pool, region) {
  const docs = [];
  const tag = (id) => `story-${region}-${id}`;

  const chapters = await query(
    pool,
    `SELECT s.season_id, s.season_name,
            r.route_id, r.route_name,
            c.chapter_id, c.chapter_text_asset_id, c.chapter_title, c.stories
     FROM main_quest_season s
     JOIN main_quest_route r ON r.season_id = s.season_id
     JOIN main_quest_chapter c ON c.route_id = r.route_id
     ORDER BY s."order", s.season_id, r."order", r.route_id, c."order", c.chapter_id, c.chapter_text_asset_id`,
  );
  const seasonIndex = new Map();
  const routeIndex = new Map();
  const chapterCounters = new Map();
  for (const row of chapters) {
    if (!seasonIndex.has(row.season_id)) {
      seasonIndex.set(row.season_id, seasonIndex.size);
    }
    if (!routeIndex.has(row.route_id)) {
      routeIndex.set(row.route_id, routeIndex.size);
    }
    const chapterIndex = chapterCounters.get(row.route_id) ?? 0;
    chapterCounters.set(row.route_id, chapterIndex + 1);
    docs.push({
      id: tag(`main-${row.chapter_id}-${row.chapter_text_asset_id}`),
      type: "story",
      title: row.chapter_title || `Chapter ${row.chapter_id}`,
      subtitle: [row.season_name, row.route_name].filter(Boolean).join(" · "),
      description: joinStoryTexts(row.stories),
      url: `/database/stories/main?season=${seasonIndex.get(row.season_id)}&route=${routeIndex.get(row.route_id)}&chapter=${chapterIndex}`,
      image: firstStoryImage(row.stories),
      regions: [region],
    });
  }

  const archives = await query(
    pool,
    `SELECT id, name, number, story, image_path FROM lost_archive ORDER BY id`,
  );
  for (const row of archives) {
    if (!row.name) continue;
    docs.push({
      id: tag(`archive-${row.id}`),
      type: "story",
      title: row.name,
      subtitle: row.number ? `Lost archive ${row.number}` : "Lost archive",
      description: stripText(row.story, 4000),
      url: `/database/stories/lost-archives?archive=${row.id}`,
      image: row.image_path ? `${CDN_URL}${row.image_path}` : undefined,
      regions: [region],
    });
  }

  const remnants = await query(
    pool,
    `SELECT id, name, effect, story, image_path FROM remnant ORDER BY id`,
  );
  for (const row of remnants) {
    if (!row.name) continue;
    docs.push({
      id: tag(`remnant-${row.id}`),
      type: "story",
      title: row.name,
      subtitle: "Remnant",
      description: stripText(
        [row.story, row.effect].filter(Boolean).join(" "),
        4000,
      ),
      url: `/database/stories/remnants?remnant=${row.id}`,
      image: row.image_path ? `${CDN_URL}${row.image_path}` : undefined,
      regions: [region],
    });
  }

  const characters = await query(
    pool,
    `SELECT character_id, name, image_path, character_stories, ex_stories, rod_stories, hidden_stories
     FROM character`,
  );
  const characterSections = [
    ["character_stories", "Character story", "characters"],
    ["ex_stories", "EX story", "ex-characters"],
    ["hidden_stories", "Hidden story", "hidden-stories"],
    ["rod_stories", "Rod story", "rod-characters"],
  ];
  for (const row of characters) {
    if (!row.name) continue;
    for (const [field, label, section] of characterSections) {
      const stories = row[field];
      if (!Array.isArray(stories) || stories.length === 0) continue;
      docs.push({
        id: tag(`${section}-${row.character_id}`),
        type: "story",
        title: row.name,
        subtitle: label,
        description: joinStoryTexts(stories),
        url: `/database/stories/${section}?character=${row.character_id}`,
        image: row.image_path ? `${CDN_URL}${row.image_path}` : undefined,
        regions: [region],
      });
    }
  }

  const anecdotes = await query(
    pool,
    `SELECT id, name, stories FROM card_story ORDER BY id`,
  );
  for (const row of anecdotes) {
    if (!row.name) continue;
    docs.push({
      id: tag(`anecdote-${row.id}`),
      type: "story",
      title: row.name,
      subtitle: "Anecdote",
      description: joinStoryTexts(row.stories),
      url: `/database/stories/anecdotes?anecdote=${row.id}`,
      image: firstStoryImage(row.stories),
      regions: [region],
    });
  }

  const events = await query(
    pool,
    `SELECT id, name, image_path, stories FROM event ORDER BY id`,
  );
  for (const row of events) {
    if (!row.name) continue;
    docs.push({
      id: tag(`event-${row.id}`),
      type: "story",
      title: row.name,
      subtitle: "Event story",
      description: joinStoryTexts(row.stories),
      url: `/database/stories/events?event=${row.id}`,
      image: row.image_path ? `${CDN_URL}${row.image_path}.png` : undefined,
      regions: [region],
    });
  }

  const weaponStories = await query(
    pool,
    `SELECT w.weapon_id, w.slug, w.name, w.image_path, ws.story
     FROM weapon w
     JOIN weapon_story_link l ON l.weapon_id = w.weapon_id
     JOIN weapon_story ws ON ws.id = l.weapon_story_id
     WHERE w.evolution_order = 1
     ORDER BY w.weapon_id`,
  );
  const storiesByWeapon = new Map();
  for (const row of weaponStories) {
    const entry = storiesByWeapon.get(row.weapon_id) ?? {
      ...row,
      texts: [],
    };
    if (row.story) entry.texts.push(row.story);
    storiesByWeapon.set(row.weapon_id, entry);
  }
  for (const row of storiesByWeapon.values()) {
    if (!row.name) continue;
    docs.push({
      id: tag(`weapon-${row.weapon_id}`),
      type: "story",
      title: row.name,
      subtitle: "Weapon story",
      description: stripText(row.texts.join(" "), 4000),
      url: `/database/stories/weapons?weapon=${slugOr(row.slug, row.name)}`,
      image: row.image_path
        ? `${CDN_URL}${row.image_path}standard.png`
        : undefined,
      regions: [region],
    });
  }

  return docs;
}

async function buildNrgDocuments(pool) {
  const docs = [];

  const notices = await query(
    pool,
    `SELECT notification_id, information_type, title, body, release_time, thumbnail_path
     FROM notification`,
  );
  for (const row of notices) {
    if (!row.title) continue;
    docs.push({
      id: `notice-all-${row.notification_id}`,
      type: "notice",
      title: row.title,
      subtitle: row.information_type ?? "Notice",
      description: stripText(row.body, 300),
      url: `/notice/${row.notification_id}`,
      image: row.thumbnail_path
        ? `${NOTICE_THUMBNAIL_BASE}${row.thumbnail_path}`
        : undefined,
      regions: ALL_REGIONS,
      releaseTime: toUnix(row.release_time),
    });
  }

  const loadouts = await query(
    pool,
    `SELECT loadout_id, title, description, slug, type, attribute, created_at
     FROM loadouts`,
  );
  for (const row of loadouts) {
    docs.push({
      id: `loadout-all-${row.loadout_id}`,
      type: "loadout",
      title: row.title,
      subtitle: [row.type, row.attribute].filter(Boolean).join(" · "),
      description: stripText(row.description, 300),
      url: `/loadout/${row.slug}`,
      regions: ALL_REGIONS,
      releaseTime: toUnix(row.created_at),
    });
  }

  const tierlists = await query(
    pool,
    `SELECT tierlist_id, title, description, slug, type, attribute, created_at
     FROM tierlists
     WHERE is_unlisted IS NOT TRUE`,
  );
  for (const row of tierlists) {
    docs.push({
      id: `tierlist-all-${row.tierlist_id}`,
      type: "tierlist",
      title: row.title,
      subtitle: [row.type, row.attribute].filter(Boolean).join(" · "),
      description: stripText(row.description, 300),
      url: `/tierlist/${row.slug}`,
      regions: ALL_REGIONS,
      releaseTime: toUnix(row.created_at),
    });
  }

  return docs;
}

function strapiOrigin() {
  const endpoint = process.env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT;
  return endpoint ? new URL(endpoint).origin : "";
}

function strapiImage(imageAttributes) {
  if (!imageAttributes) return undefined;
  const url =
    imageAttributes.formats?.thumbnail?.url ??
    imageAttributes.formats?.small?.url ??
    imageAttributes.url;
  if (!url) return undefined;
  if (url.startsWith("http")) return url;
  return `${strapiOrigin()}${url}`;
}

async function fetchStrapiAll(path) {
  const base = process.env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT;
  if (!base) {
    console.warn(`Skipping Strapi ${path}: no endpoint configured.`);
    return [];
  }
  const rows = [];
  for (let page = 1; ; page++) {
    const separator = path.includes("?") ? "&" : "?";
    const url = `${base}/${path}${separator}pagination[page]=${page}&pagination[pageSize]=100`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Strapi ${path} page ${page}: HTTP ${response.status}`);
    }
    const json = await response.json();
    const data = Array.isArray(json.data) ? json.data : json.data ? [json.data] : [];
    rows.push(...data);
    const pagination = json.meta?.pagination;
    if (pagination) {
      if (page >= pagination.pageCount) break;
    } else if (data.length < 100) {
      break;
    }
  }
  return rows;
}

async function buildStrapiDocuments() {
  const docs = [];

  const [guides, events, faqEntries] = await Promise.all([
    fetchStrapiAll("guides?populate=*"),
    fetchStrapiAll("events?populate=*"),
    fetchStrapiAll("faq?populate=*"),
  ]);
  for (const entry of guides) {
    const attr = entry.attributes ?? entry;
    if (!attr.title || !attr.slug) continue;
    docs.push({
      id: `guide-all-${entry.id}`,
      type: "guide",
      title: attr.title,
      subtitle: attr.author ? `Guide · ${attr.author}` : "Guide",
      description: stripText(attr.description ?? attr.content),
      url: `/guide/${attr.slug}`,
      image:
        strapiImage(attr.cover?.data?.attributes) ??
        strapiImage(attr.thumbnail?.data?.attributes),
      regions: ALL_REGIONS,
      releaseTime: toUnix(attr.publishedAt ?? attr.createdAt),
    });
  }

  for (const entry of events) {
    const attr = entry.attributes ?? entry;
    if (!attr.title || !attr.slug) continue;
    docs.push({
      id: `event-all-${entry.id}`,
      type: "event",
      title: attr.title,
      subtitle: attr.type ? `Event · ${attr.type}` : "Event",
      description: stripText(attr.content),
      url: `/event/${attr.slug}`,
      image: strapiImage(attr.image?.data?.attributes),
      regions: ALL_REGIONS,
      releaseTime: toUnix(attr.start_date ?? attr.publishedAt),
    });
  }

  for (const entry of faqEntries) {
    const attr = entry.attributes ?? entry;
    for (const qa of attr.qa ?? []) {
      if (!qa.question) continue;
      docs.push({
        id: `faq-all-${entry.id}-${qa.id}`,
        type: "faq",
        title: qa.question,
        subtitle: "FAQ",
        description: stripText(qa.answer, 300),
        url: "/faq",
        regions: ALL_REGIONS,
      });
    }
  }

  return docs;
}

async function meili(path, { method = "GET", body } = {}) {
  const response = await fetch(`${ENDPOINT}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ADMIN_KEY}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      `Meilisearch ${method} ${path}: HTTP ${response.status} ${JSON.stringify(json)}`,
    );
  }
  return json;
}

async function waitForTask(taskUid) {
  for (;;) {
    const task = await meili(`/tasks/${taskUid}`);
    if (task.status === "succeeded") return;
    if (task.status === "failed" || task.status === "canceled") {
      throw new Error(
        `Meilisearch task ${taskUid} ${task.status}: ${task.error?.message ?? "unknown error"} [${task.error?.code ?? "no code"}]`,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

async function replaceIndex(documents) {
  try {
    const task = await meili("/indexes", {
      method: "POST",
      body: { uid: INDEX_UID, primaryKey: "id" },
    });
    await waitForTask(task.taskUid);
  } catch (error) {
    if (!String(error.message).includes("index_already_exists")) throw error;
  }

  const settingsTask = await meili(`/indexes/${INDEX_UID}/settings`, {
    method: "PATCH",
    body: {
      searchableAttributes: ["title", "subtitle", "description"],
      displayedAttributes: [
        "id",
        "type",
        "title",
        "description",
        "subtitle",
        "url",
        "image",
        "regions",
        "releaseTime",
        "attribute",
        "rarity",
        "weaponType",
        "imagePath",
        "isDark",
      ],
      filterableAttributes: ["type", "regions"],
      sortableAttributes: ["releaseTime"],
    },
  });
  await waitForTask(settingsTask.taskUid);

  const deleteTask = await meili(`/indexes/${INDEX_UID}/documents`, {
    method: "DELETE",
  });
  await waitForTask(deleteTask.taskUid);

  for (let i = 0; i < documents.length; i += BATCH_SIZE) {
    const batch = documents.slice(i, i + BATCH_SIZE);
    const task = await meili(`/indexes/${INDEX_UID}/documents`, {
      method: "POST",
      body: batch,
    });
    await waitForTask(task.taskUid);
    console.log(
      `Indexed ${Math.min(i + BATCH_SIZE, documents.length)}/${documents.length} documents.`,
    );
  }
}

async function main() {
  const tasks = [];
  if (pools.dump) {
    tasks.push(buildDumpDocuments(pools.dump, "GLOBAL"));
    tasks.push(buildStoryDocuments(pools.dump, "GLOBAL"));
  }
  if (pools.dumpJp) {
    tasks.push(buildDumpDocuments(pools.dumpJp, "JP"));
    tasks.push(buildStoryDocuments(pools.dumpJp, "JP"));
  }
  if (pools.nrg) {
    tasks.push(buildNrgDocuments(pools.nrg));
  }
  tasks.push(buildStrapiDocuments());

  const documents = (await Promise.all(tasks)).flat();

  const stats = new Map();
  for (const doc of documents) {
    const key = `${doc.type} (${doc.regions.join("+")})`;
    stats.set(key, (stats.get(key) ?? 0) + 1);
  }
  console.log(`Built ${documents.length} documents:`);
  for (const [key, count] of [...stats.entries()].sort()) {
    console.log(`  ${key}: ${count}`);
  }

  const ids = new Set();
  for (const doc of documents) {
    if (ids.has(doc.id)) {
      throw new Error(`Duplicate document id: ${doc.id}`);
    }
    ids.add(doc.id);
    if (!doc.title || !doc.url) {
      throw new Error(`Document ${doc.id} is missing a title or url.`);
    }
  }

  if (DRY_RUN) {
    console.log("\nDry run — Meilisearch was not touched.");
    console.log("Sample documents:");
    for (const doc of documents.slice(0, 3)) {
      console.log(JSON.stringify(doc, null, 2));
    }
    return;
  }

  if (!ADMIN_KEY) {
    throw new Error(
      "MEILISEARCH_ADMIN_KEY is required to write to the index (not needed for --dry-run).",
    );
  }

  console.log(`\nReplacing all documents in index "${INDEX_UID}" at ${ENDPOINT}...`);
  await replaceIndex(documents);
  console.log("Done.");
}

main()
  .catch((error) => {
    console.error(error.message ?? error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.all(
      Object.values(pools).map((pool) => pool?.end().catch(() => {})),
    );
  });
