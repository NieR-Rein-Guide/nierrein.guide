import MemoirsPage from "./MemoirsPage";
import { CDN_URL } from "@config/constants";
import { getEventById } from "@models/event";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

const dungeons = [
  {
    name: "The Dynast's Memories",
    series: [1, 2, 3, 4],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_100.png`,
  },
  {
    name: "The Officer's Memories",
    series: [5, 6, 7, 8],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_102.png`,
  },
  {
    name: "The Witch's Memories",
    series: [3, 4, 5, 6],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_101.png`,
  },
  {
    name: "Aberrant Memories",
    series: [9, 10, 11, 12],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_103.png`,
  },
  {
    name: "Magick Memories",
    series: [13, 14],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_104.png`,
  },
  {
    name: "Cyber Memories",
    series: [15, 16],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_105.png`,
  },
  {
    name: "Desert Memories",
    series: [17, 18],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_106.png`,
  },
];

const variations = [
  {
    name: "Variation: Tempestuous Senior Officer",
    eventId: 1,
    memoirs_ids: [8140, 8160, 8180],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_302.png`,
  },
  {
    name: "Variation: Cascading Armed Aberration",
    eventId: 12,
    memoirs_ids: [8200, 8220, 8240],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_303.png`,
  },
  {
    name: "Variation: Aurora Daemon",
    eventId: 17,
    memoirs_ids: [8260, 8280, 8300],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_304.png`,
  },
  {
    name: "Variation: Cascading Blossom",
    eventId: 21,
    memoirs_ids: [8320, 8340, 8360],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_305.png`,
  },
  {
    name: "Variation: Gloomy Resentful Witch",
    eventId: 219,
    memoirs_ids: [8380, 8400, 8420],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_306.png`,
  },
  {
    name: "Variation: Blazing Armed Aberration",
    eventId: 218,
    memoirs_ids: [8440, 8460, 8480],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_307.png`,
  },
  {
    name: "Variation: Cascading Daemon",
    eventId: 217,
    memoirs_ids: [8500, 8520, 8540],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_308.png`,
  },
  {
    name: "Variation: Aurora Dynast",
    eventId: 29,
    memoirs_ids: [8020, 8040, 8060],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_300.png`,
  },
  {
    name: "Variation: Aurora Blossom",
    eventId: 36,
    memoirs_ids: [8560, 8580, 8600],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_309.png`,
  },
  {
    name: "Variation: Blazing Resentful Witch",
    eventId: 39,
    memoirs_ids: [8080, 8100, 8120],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_301.png`,
  },
  {
    name: "Variation: Gloomy Armed Aberration",
    eventId: 60,
    memoirs_ids: [8920, 8940, 8960],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_315.png`,
  },
  {
    name: "Variation: Cascading Mage",
    eventId: 69,
    memoirs_ids: [8980, 9000, 9020],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_316.png`,
  },
  {
    name: "Variation: Aurora Phantom",
    eventId: 90,
    memoirs_ids: [9040, 9060, 9080],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_318.png`,
  },
  /* {
    name: "Variation: Puppets Parrah-Noya",
    eventId: 109,
    memoirs_ids: [],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_317.png`,
  }, */
  {
    name: "Variation: Blazing Dynast",
    eventId: 127,
    memoirs_ids: [9100, 9120, 9140],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_321.png`,
  },
  {
    name: "Variation: Tempestuous Daemon",
    eventId: 153,
    memoirs_ids: [9160, 9180, 9200],
    image_path: `${CDN_URL}ui/quest/en/banner/event_banner_322.png`,
  },
];

export default async function Page() {
  const memoirs = await cachedPrismaRead("dump", "memoir_series", "findMany", {
    orderBy: {
      memoir_series_id: "asc",
    },
    include: {
      memoir: {
        where: {
          lottery_id: 5,
          rarity: "SS_RARE",
        },
      },
    },
  });

  const memoirsByDungeons = dungeons.map((dungeon) => {
    const matchedMemoirs = dungeon.series
      .map((serieId) => memoirs[serieId - 1])
      .map((serie) => ({
        ...serie,
        memoir: serie.memoir.filter((mem) => !mem.is_variation_memoir),
      }));

    return {
      ...dungeon,
      memoirs: matchedMemoirs,
    };
  });

  const memoirsByVariations = await Promise.all(
    variations.map(async (variation) => {
      const allMemoirs = memoirs.map((memoir) => memoir.memoir).flat();
      const matchedMemoirs = allMemoirs
        .filter((memoir) => variation.memoirs_ids.includes(memoir.memoir_id))
        .map((mem) => ({
          ...mem,
          serie: memoirs.find((m) => m.memoir_series_id === mem.series_id),
        }));

      const event = await getEventById(variation.eventId);

      return {
        ...variation,
        memoirs: matchedMemoirs,
        event,
      };
    }),
  );

  const props = JSON.parse(
    JSON.stringify({
      memoirs,
      memoirsByDungeons,
      memoirsByVariations,
    }),
  );

  return <MemoirsPage {...props} />;
}
