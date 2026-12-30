#!/usr/bin/env node

import "dotenv/config";
import pg from "pg";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  S3Client,
  ListBucketsCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = join(__dirname, "../src/data/stats.json");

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

async function queryOne(pool, text) {
  const rows = await query(pool, text);
  return rows[0] ?? {};
}

async function collectDumpStats(pool, region) {
  const [
    characterCount,
    costumeCount,
    costumeByAttribute,
    costumeByWeaponType,
    costumeByRarity,
    costumeExCount,
    costumeRdCount,
    weaponCount,
    weaponByAttribute,
    weaponByType,
    weaponExCount,
    weaponSubjugationCount,
    weaponRdCount,
    companionCount,
    companionByAttribute,
    memoirCount,
    memoirByRarity,
    emblemCount,
    debrisCount,
    debrisByRarity,
    eventCount,
    mainQuestSeasons,
    mainQuestRoutes,
    mainQuestChapters,
    lostArchiveCount,
    remnantCount,
    cardStoryCount,
    weaponStoryCount,
    costumeAbilityCount,
    weaponAbilityCount,
    costumeSkillCount,
    weaponSkillCount,
    companionSkillCount,
    companionAbilityCount,
    firstRelease,
    latestRelease,
    limitedCostumes,
  ] = await Promise.all([
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM character`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM costume`),
    query(
      pool,
      `SELECT attribute, COUNT(*)::int AS count FROM costume WHERE attribute IS NOT NULL GROUP BY attribute ORDER BY count DESC`,
    ),
    query(
      pool,
      `SELECT weapon_type, COUNT(*)::int AS count FROM costume WHERE weapon_type IS NOT NULL GROUP BY weapon_type ORDER BY count DESC`,
    ),
    query(
      pool,
      `SELECT rarity, COUNT(*)::int AS count FROM costume WHERE rarity IS NOT NULL GROUP BY rarity ORDER BY count DESC`,
    ),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM costume WHERE is_ex_costume = true`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM costume WHERE is_rd_costume = true`),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT evolution_group_id)::int AS count FROM weapon`,
    ),
    query(
      pool,
      `SELECT attribute, COUNT(DISTINCT evolution_group_id)::int AS count FROM weapon WHERE attribute IS NOT NULL GROUP BY attribute ORDER BY count DESC`,
    ),
    query(
      pool,
      `SELECT weapon_type, COUNT(DISTINCT evolution_group_id)::int AS count FROM weapon WHERE weapon_type IS NOT NULL GROUP BY weapon_type ORDER BY count DESC`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT evolution_group_id)::int AS count FROM weapon WHERE is_ex_weapon = true`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT evolution_group_id)::int AS count FROM weapon WHERE is_subjugation_weapon = true`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT evolution_group_id)::int AS count FROM weapon WHERE is_rd_weapon = true`,
    ),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM companion`),
    query(
      pool,
      `SELECT attribute, COUNT(*)::int AS count FROM companion WHERE attribute IS NOT NULL GROUP BY attribute ORDER BY count DESC`,
    ),
    queryOne(pool, `SELECT COUNT(DISTINCT name)::int AS count FROM memoir WHERE name IS NOT NULL`),
    query(
      pool,
      `SELECT rarity, COUNT(DISTINCT name)::int AS count FROM memoir WHERE rarity IS NOT NULL AND name IS NOT NULL GROUP BY rarity ORDER BY count DESC`,
    ),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM emblem`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM debris`),
    query(
      pool,
      `SELECT rarity, COUNT(*)::int AS count FROM debris WHERE rarity IS NOT NULL GROUP BY rarity ORDER BY count DESC`,
    ),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM event`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM main_quest_season`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM main_quest_route`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM main_quest_chapter`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM lost_archive`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM remnant`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM card_story`),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT weapon_id)::int AS count FROM weapon_story_link`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT ability_id)::int AS count FROM costume_ability`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT ability_id)::int AS count FROM weapon_ability`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT skill_id)::int AS count FROM costume_skill`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT skill_id)::int AS count FROM weapon_skill`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT skill_id)::int AS count FROM companion_skill`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT ability_id)::int AS count FROM companion_ability`,
    ),
    queryOne(
      pool,
      `SELECT MIN(release_time) AS date FROM costume`,
    ),
    queryOne(
      pool,
      `SELECT MAX(release_time) AS date FROM costume`,
    ),
    queryOne(
      pool,
      `SELECT COUNT(DISTINCT costume_id)::int AS count FROM costume_karma_slot`,
    ),
  ]);

  const charactersWithStories = await query(
    pool,
    `SELECT character_stories, ex_stories, rod_stories, hidden_stories FROM character`,
  );
  let characterStoryCount = 0;
  let exStoryCount = 0;
  let rodStoryCount = 0;
  let hiddenStoryCount = 0;
  for (const row of charactersWithStories) {
    if (Array.isArray(row.character_stories)) characterStoryCount += row.character_stories.length;
    if (Array.isArray(row.ex_stories)) exStoryCount += row.ex_stories.length;
    if (Array.isArray(row.rod_stories)) rodStoryCount += row.rod_stories.length;
    if (Array.isArray(row.hidden_stories)) hiddenStoryCount += row.hidden_stories.length;
  }

  return {
    region,
    characters: characterCount.count ?? 0,
    costumes: {
      total: costumeCount.count ?? 0,
      ex: costumeExCount.count ?? 0,
      rd: costumeRdCount.count ?? 0,
      withKarma: limitedCostumes.count ?? 0,
      byAttribute: Object.fromEntries(
        costumeByAttribute.map((r) => [r.attribute, r.count]),
      ),
      byWeaponType: Object.fromEntries(
        costumeByWeaponType.map((r) => [r.weapon_type, r.count]),
      ),
      byRarity: Object.fromEntries(
        costumeByRarity.map((r) => [r.rarity, r.count]),
      ),
    },
    weapons: {
      total: weaponCount.count ?? 0,
      ex: weaponExCount.count ?? 0,
      subjugation: weaponSubjugationCount.count ?? 0,
      rd: weaponRdCount.count ?? 0,
      byAttribute: Object.fromEntries(
        weaponByAttribute.map((r) => [r.attribute, r.count]),
      ),
      byType: Object.fromEntries(
        weaponByType.map((r) => [r.weapon_type, r.count]),
      ),
    },
    companions: {
      total: companionCount.count ?? 0,
      byAttribute: Object.fromEntries(
        companionByAttribute.map((r) => [r.attribute, r.count]),
      ),
    },
    memoirs: {
      total: memoirCount.count ?? 0,
      byRarity: Object.fromEntries(
        memoirByRarity.map((r) => [r.rarity, r.count]),
      ),
    },
    emblems: emblemCount.count ?? 0,
    debris: {
      total: debrisCount.count ?? 0,
      byRarity: Object.fromEntries(
        debrisByRarity.map((r) => [r.rarity, r.count]),
      ),
    },
    events: eventCount.count ?? 0,
    stories: {
      mainQuestSeasons: mainQuestSeasons.count ?? 0,
      mainQuestRoutes: mainQuestRoutes.count ?? 0,
      mainQuestChapters: mainQuestChapters.count ?? 0,
      lostArchives: lostArchiveCount.count ?? 0,
      remnants: remnantCount.count ?? 0,
      cardStories: cardStoryCount.count ?? 0,
      weaponStories: weaponStoryCount.count ?? 0,
      characterStories: characterStoryCount,
      exStories: exStoryCount,
      rodStories: rodStoryCount,
      hiddenStories: hiddenStoryCount,
    },
    abilities: {
      costume: costumeAbilityCount.count ?? 0,
      weapon: weaponAbilityCount.count ?? 0,
      companion: companionAbilityCount.count ?? 0,
    },
    skills: {
      costume: costumeSkillCount.count ?? 0,
      weapon: weaponSkillCount.count ?? 0,
      companion: companionSkillCount.count ?? 0,
    },
    timeline: {
      firstRelease: firstRelease.date ?? null,
      latestRelease: latestRelease.date ?? null,
    },
  };
}

async function collectNrgStats(pool) {
  const [
    loadoutCount,
    loadoutVotes,
    tierlistCount,
    tierlistVotes,
    notificationCount,
    limitedCostumeCount,
    collabCostumeCount,
    storyCostumeCount,
  ] = await Promise.all([
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM loadouts`),
    queryOne(pool, `SELECT COALESCE(SUM(votes), 0)::int AS total FROM loadouts`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM tierlists WHERE is_unlisted IS NOT TRUE`),
    queryOne(pool, `SELECT COALESCE(SUM(votes), 0)::int AS total FROM tierlists WHERE is_unlisted IS NOT TRUE`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM notification`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM costumes_link WHERE is_limited = true`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM costumes_link WHERE is_collab = true`),
    queryOne(pool, `SELECT COUNT(*)::int AS count FROM costumes_link WHERE is_story = true`),
  ]);

  const loadoutsByType = await query(
    pool,
    `SELECT type, COUNT(*)::int AS count FROM loadouts GROUP BY type ORDER BY count DESC`,
  );

  const loadoutsByAttribute = await query(
    pool,
    `SELECT attribute, COUNT(*)::int AS count FROM loadouts GROUP BY attribute ORDER BY count DESC`,
  );

  const tierlistsByType = await query(
    pool,
    `SELECT type, COUNT(*)::int AS count FROM tierlists WHERE is_unlisted IS NOT TRUE GROUP BY type ORDER BY count DESC`,
  );

  return {
    loadouts: {
      total: loadoutCount.count ?? 0,
      totalVotes: loadoutVotes.total ?? 0,
      byType: Object.fromEntries(loadoutsByType.map((r) => [r.type, r.count])),
      byAttribute: Object.fromEntries(
        loadoutsByAttribute.map((r) => [r.attribute, r.count]),
      ),
    },
    tierlists: {
      total: tierlistCount.count ?? 0,
      totalVotes: tierlistVotes.total ?? 0,
      byType: Object.fromEntries(
        tierlistsByType.map((r) => [r.type, r.count]),
      ),
    },
    notifications: notificationCount.count ?? 0,
    costumeLinks: {
      limited: limitedCostumeCount.count ?? 0,
      collab: collabCostumeCount.count ?? 0,
      story: storyCostumeCount.count ?? 0,
    },
  };
}

async function collectS3Stats() {
  const accessKey = process.env.S3_ACCESS_KEY;
  const secretKey = process.env.S3_SECRET_KEY;
  const endpoint = process.env.S3_ENDPOINT || "s3.eu-central-1.wasabisys.com";
  const region = process.env.S3_REGION || "eu-central-1";

  if (!accessKey || !secretKey) {
    console.warn("  Skipping S3 stats: no credentials configured.");
    return null;
  }

  const client = new S3Client({
    endpoint: `https://${endpoint}`,
    region,
    credentials: {
      accessKeyId: accessKey,
      secretAccessKey: secretKey,
    },
    forcePathStyle: true,
  });

  try {
    const bucketsResponse = await client.send(new ListBucketsCommand({}));
    const buckets = bucketsResponse.Buckets ?? [];

    let totalSize = 0;
    let totalObjects = 0;
    const bucketSizes = [];

    for (const bucket of buckets) {
      const bucketName = bucket.Name;
      if (!bucketName) continue;

      let bucketSize = 0;
      let bucketObjects = 0;
      let continuationToken;

      try {
        do {
          const response = await client.send(
            new ListObjectsV2Command({
              Bucket: bucketName,
              ContinuationToken: continuationToken,
            }),
          );

          for (const obj of response.Contents ?? []) {
            bucketSize += obj.Size ?? 0;
            bucketObjects += 1;
          }

          continuationToken = response.IsTruncated
            ? response.NextContinuationToken
            : undefined;
        } while (continuationToken);

        totalSize += bucketSize;
        totalObjects += bucketObjects;
        bucketSizes.push({ name: bucketName, size: bucketSize, objects: bucketObjects });
        console.log(`    ${bucketName}: ${formatBytes(bucketSize)} (${bucketObjects} objects)`);
      } catch (error) {
        console.warn(`    Skipping ${bucketName}: ${error.message}`);
        bucketSizes.push({ name: bucketName, size: 0, objects: 0, error: error.message });
      }
    }

    return {
      totalSize,
      totalSizeFormatted: formatBytes(totalSize),
      totalObjects,
      bucketCount: buckets.length,
      buckets: bucketSizes,
    };
  } catch (error) {
    console.warn(`  S3 stats failed: ${error.message}`);
    return null;
  }
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

async function collectGitHubStats() {
  const org = "NieR-Rein-Guide";
  const token = process.env.GITHUB_TOKEN;
  const headers = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "nierrein-guide-stats",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  async function gh(path) {
    const response = await fetch(`https://api.github.com${path}`, { headers });
    if (!response.ok) {
      throw new Error(`GitHub API ${path}: HTTP ${response.status}`);
    }
    return response.json();
  }

  try {
    const repos = [];
    for (let page = 1; ; page++) {
      const batch = await gh(`/orgs/${org}/repos?per_page=100&page=${page}&type=public`);
      if (!Array.isArray(batch) || batch.length === 0) break;
      repos.push(...batch);
      if (batch.length < 100) break;
    }

    console.log(`    Found ${repos.length} repositories.`);

    let totalCommits = 0;
    const contributorsMap = new Map();

    for (const repo of repos) {
      try {
        for (let page = 1; ; page++) {
          const contributors = await gh(
            `/repos/${org}/${repo.name}/contributors?per_page=100&page=${page}&anon=true`,
          );
          if (!Array.isArray(contributors) || contributors.length === 0) break;

          for (const contributor of contributors) {
            totalCommits += contributor.contributions ?? 0;
            const login = contributor.login ?? contributor.name ?? contributor.email;
            if (!login) continue;

            const existing = contributorsMap.get(login);
            if (existing) {
              existing.contributions += contributor.contributions ?? 0;
              existing.repos.add(repo.name);
            } else {
              contributorsMap.set(login, {
                login,
                name: contributor.name ?? login,
                avatar_url: contributor.avatar_url,
                html_url: contributor.html_url ?? `https://github.com/${login}`,
                contributions: contributor.contributions ?? 0,
                repos: new Set([repo.name]),
              });
            }
          }

          if (contributors.length < 100) break;
        }
      } catch (error) {
        console.warn(`    Skipping ${repo.name}: ${error.message}`);
      }
    }

    const contributors = Array.from(contributorsMap.values())
      .map((c) => ({
        ...c,
        repos: Array.from(c.repos),
        repoCount: c.repos.size,
      }))
      .sort((a, b) => b.contributions - a.contributions);

    return {
      repoCount: repos.length,
      totalCommits,
      contributorCount: contributors.length,
      contributors: contributors.slice(0, 50),
    };
  } catch (error) {
    console.warn(`  GitHub stats failed: ${error.message}`);
    return null;
  }
}

async function collectUmamiStats() {
  const apiKey = process.env.UMAMI_API_KEY;
  const websiteId = process.env.UMAMI_WEBSITE_ID;
  const endpoint = process.env.UMAMI_API_ENDPOINT || "https://analytics.nierrein.guide/api";

  if (!apiKey || !websiteId) {
    console.warn("  Skipping Umami stats: UMAMI_API_KEY or UMAMI_WEBSITE_ID not configured.");
    return null;
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json",
  };

  async function umami(path) {
    const response = await fetch(`${endpoint}${path}`, { headers });
    if (!response.ok) {
      throw new Error(`Umami API ${path}: HTTP ${response.status}`);
    }
    return response.json();
  }

  try {
    const now = Date.now();
    const startAt = new Date("2020-01-01T00:00:00.000Z").getTime();
    const endAt = now;

    const [stats, topPages] = await Promise.all([
      umami(`/websites/${websiteId}/stats?startAt=${startAt}&endAt=${endAt}`),
      umami(`/websites/${websiteId}/metrics?startAt=${startAt}&endAt=${endAt}&type=path&limit=10`),
    ]);

    const val = (obj) => {
      if (obj == null) return 0;
      if (typeof obj === "number") return obj;
      return obj.value ?? obj;
    };

    const pageviews = val(stats.pageviews);
    const visitors = val(stats.visitors);
    const visits = val(stats.visits);
    const bounces = val(stats.bounces);
    const totaltime = val(stats.totaltime);

    const bounceRate = stats.bounceRate != null
      ? val(stats.bounceRate)
      : visits > 0 ? Math.round((bounces / visits) * 1000) / 10 : 0;
    const avgVisitDuration = stats.averageVisitDuration != null
      ? val(stats.averageVisitDuration)
      : visits > 0 ? Math.round(totaltime / visits) : 0;

    const pagesData = Array.isArray(topPages) ? topPages : (topPages.data ?? []);

    return {
      period: "all_time",
      pageviews,
      visitors,
      visits,
      bounceRate,
      avgVisitDuration,
      topPages: pagesData.slice(0, 10).map((p) => ({
        path: p.name ?? p.path ?? p.x,
        views: val(p.value) || val(p.y) || 0,
      })),
    };
  } catch (error) {
    console.warn(`  Umami stats failed: ${error.message}`);
    return null;
  }
}

async function main() {
  console.log("Generating statistics...\n");
  const stats = {
    generatedAt: new Date().toISOString(),
    global: null,
    jp: null,
    community: null,
    s3: null,
    github: null,
    umami: null,
  };

  const tasks = [];

  if (pools.dump) {
    tasks.push(
      collectDumpStats(pools.dump, "GLOBAL")
        .then((s) => {
          stats.global = s;
          console.log("  GLOBAL dump stats collected.");
        })
        .catch((error) => {
          console.warn(`  GLOBAL dump stats failed: ${error.message || String(error)}`);
        }),
    );
  }

  if (pools.dumpJp) {
    tasks.push(
      collectDumpStats(pools.dumpJp, "JP")
        .then((s) => {
          stats.jp = s;
          console.log("  JP dump stats collected.");
        })
        .catch((error) => {
          console.warn(`  JP dump stats failed: ${error.message || String(error)}`);
        }),
    );
  }

  if (pools.nrg) {
    tasks.push(
      collectNrgStats(pools.nrg)
        .then((s) => {
          stats.community = s;
          console.log("  Community (NRG) stats collected.");
        })
        .catch((error) => {
          console.warn(`  Community (NRG) stats failed: ${error.message || String(error)}`);
        }),
    );
  }

  tasks.push(
    collectS3Stats().then((s) => {
      if (s) {
        stats.s3 = s;
        console.log(`  S3 stats collected: ${s.totalSizeFormatted} across ${s.bucketCount} buckets.`);
      }
    }),
  );

  tasks.push(
    collectGitHubStats().then((s) => {
      if (s) {
        stats.github = s;
        console.log(`  GitHub stats collected: ${s.totalCommits} commits, ${s.contributorCount} contributors across ${s.repoCount} repos.`);
      }
    }),
  );

  tasks.push(
    collectUmamiStats().then((s) => {
      if (s) {
        stats.umami = s;
        console.log(`  Umami stats collected: ${s.pageviews} pageviews, ${s.visitors} visitors (all time).`);
      }
    }),
  );

  await Promise.all(tasks);

  let existing = {};
  try {
    existing = JSON.parse(readFileSync(OUTPUT_PATH, "utf-8"));
  } catch {}

  for (const key of ["global", "jp", "community", "s3", "github", "umami"]) {
    if (!stats[key] && existing[key]) {
      stats[key] = existing[key];
      console.log(`  Preserved existing ${key} data (fetch failed).`);
    }
  }

  if (stats.global?.timeline?.firstRelease) {
    const first = new Date(stats.global.timeline.firstRelease);
    const now = new Date();
    stats.daysSinceLaunch = Math.floor((now - first) / (1000 * 60 * 60 * 24));
  }

  if (stats.global && stats.jp) {
    stats.jpLead = {
      costumes: stats.jp.costumes.total - stats.global.costumes.total,
      weapons: stats.jp.weapons.total - stats.global.weapons.total,
      characters: stats.jp.characters - stats.global.characters,
      companions: stats.jp.companions.total - stats.global.companions.total,
      memoirs: stats.jp.memoirs.total - stats.global.memoirs.total,
    };
  }

  writeFileSync(OUTPUT_PATH, JSON.stringify(stats, null, 2) + "\n");
  console.log(`\nStats written to ${OUTPUT_PATH}`);

  console.log("\n=== Summary ===");
  if (stats.global) {
    console.log(`GLOBAL: ${stats.global.costumes.total} costumes, ${stats.global.weapons.total} weapons, ${stats.global.characters} characters`);
  }
  if (stats.jp) {
    console.log(`JP:     ${stats.jp.costumes.total} costumes, ${stats.jp.weapons.total} weapons, ${stats.jp.characters} characters`);
  }
  if (stats.community) {
    console.log(`Community: ${stats.community.loadouts.total} loadouts, ${stats.community.tierlists.total} tierlists`);
  }
  if (stats.s3) {
    console.log(`S3: ${stats.s3.totalSizeFormatted} across ${stats.s3.bucketCount} buckets`);
  }
  if (stats.github) {
    console.log(`GitHub: ${stats.github.totalCommits} commits, ${stats.github.contributorCount} contributors across ${stats.github.repoCount} repos`);
  }
  if (stats.umami) {
    console.log(`Umami: ${stats.umami.pageviews.toLocaleString()} pageviews, ${stats.umami.visitors.toLocaleString()} visitors (all time)`);
  }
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
