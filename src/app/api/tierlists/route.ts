import prisma from "@libs/prisma";
import slug from "slugg";
import { uid } from "uid";
import { getUncachedTierlist } from "@models/tiers";
import { EmbedBuilder } from "@discordjs/builders";
import { Colors, WebhookClient } from "discord.js";
import { env } from "../../../env";
import { FEATURED_TIERLISTS } from "@config/constants";

const ALLOW = "GET, POST, PUT";

function methodNotAllowed(): Response {
  return Response.json(
    { message: "Method Not Allowed" },
    { status: 405, headers: { Allow: ALLOW } },
  );
}

export async function POST(request: Request) {
  /**
   * POST NEW LOADOUT
   */
  try {
    const { title, description, type, attribute, tiers } = await request.json();

    if (
      !title ||
      !description ||
      !tiers ||
      tiers.length === 0 ||
      tiers.every((tier) => tier.items.length === 0)
    ) {
      return Response.json(
        {
          error: "Missing data.",
        },
        { status: 400 },
      );
    }

    const result = await prisma.nrg.tierlists.create({
      data: {
        title,
        slug: `${slug(title)}-${uid()}`,
        description,
        type,
        attribute,
        edit_key: uid(24),
        updated_at: new Date(),
        created_at: new Date(),
      },
    });

    for (const [index, tier] of tiers.entries()) {
      const tierResult = await prisma.nrg.tiers.create({
        data: {
          tier: tier.tier,
          description: tier.description,
          position: index,
          tierlist_id: result.tierlist_id,
        },
      });

      await prisma.nrg.tiers_items.createMany({
        data: tier.items.map((item, index) => ({
          item_id: item.costume_id || item.weapon_id,
          position: index,
          tier_id: tierResult.id,
          tooltip: item.tooltip ?? undefined,
          tooltip_is_important: item.tooltip_is_important ?? false,
          awakening_step: item.awakening_step ?? 0,
          attribute: item.preferred_attribute ?? "",
        })),
      });
    }

    return Response.json(
      {
        tierlist: result,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return Response.json(
      {
        error: error.message,
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  /**
   * Edit tierlist
   * - Delete all tiers and tiers items
   * - Repopulate them
   */
  const {
    title,
    description,
    type,
    attribute,
    tiers,
    edit_key,
  }: {
    title: string;
    description: string;
    type: string;
    attribute: string;
    tiers;
    edit_key: string;
  } = await request.json();

  if (
    !title ||
    !description ||
    !tiers ||
    tiers.length === 0 ||
    tiers.every((tier) => tier.items.length === 0) ||
    !edit_key
  ) {
    return Response.json(
      {
        error: "Missing data.",
      },
      { status: 400 },
    );
  }

  const tierlist = await prisma.nrg.tierlists.findFirst({
    where: {
      edit_key,
    },
  });

  await prisma.nrg.tiers.deleteMany({
    where: {
      tierlist_id: tierlist.tierlist_id,
    },
  });

  const result = await prisma.nrg.tierlists.update({
    where: {
      tierlist_id: tierlist.tierlist_id,
    },
    data: {
      title,
      description,
      type,
      attribute,
      updated_at: new Date(),
    },
  });

  for (const [index, tier] of tiers.entries()) {
    const tierResult = await prisma.nrg.tiers.create({
      data: {
        tier: tier.tier,
        description: tier.description,
        position: index,
        tierlist_id: result.tierlist_id,
      },
    });

    await prisma.nrg.tiers_items.createMany({
      data: tier.items.map((item, index) => ({
        item_id: item.costume_id || item.weapon_id,
        position: index,
        tier_id: tierResult.id,
        tooltip: item.tooltip ?? undefined,
        tooltip_is_important: item.tooltip_is_important ?? false,
        awakening_step: item.awakening_step ?? 0,
        attribute: item.preferred_attribute ?? "",
      })),
    });
  }

  if (
    (FEATURED_TIERLISTS.pve.includes(tierlist.tierlist_id) ||
      FEATURED_TIERLISTS.pvp.includes(tierlist.tierlist_id)) &&
    env.DISCORD_TIERLISTS_UPDATE_CHANNEL_WEBHOOK
  ) {
    const discordWebhook = new WebhookClient({
      url: env.DISCORD_TIERLISTS_UPDATE_CHANNEL_WEBHOOK,
    });

    const embed = new EmbedBuilder()
      .setTitle(`"${tierlist.title}" tierlist has been updated.`)
      .setURL(`https://nierrein.guide/tierlist/${tierlist.slug}`)
      .setThumbnail("https://nierrein.guide/ui/search/search_rank_x.png")
      .setColor(Colors.Green);

    await discordWebhook.send({
      embeds: [embed],
    });
  }

  return Response.json(
    {
      tierlist: result,
    },
    { status: 200 },
  );
}

export async function GET(request: Request) {
  /**
   * Get a formatted tierlist to load in the builder
   */
  const { searchParams } = new URL(request.url);
  const params = {};
  if (searchParams.get("edit_key")) {
    params["edit_key"] = searchParams.get("edit_key");
  }

  const { tierlist, items } = await getUncachedTierlist(params);

  const itemsById = new Map();
  if (tierlist.type === "costumes" || tierlist.type === "weapons") {
    for (const item of items) {
      const itemId =
        tierlist.type === "costumes" ? item.costume_id : item.weapon_id;
      if (!itemsById.has(itemId)) {
        itemsById.set(itemId, item);
      }
    }
  }

  const tiers = tierlist.tiers.map((tier) => {
    return {
      tier: tier.tier,
      description: tier.description,
      items: tier.tiers_items.map((tierItem) => {
        const item = itemsById.get(tierItem.item_id);

        return {
          ...tierItem,
          preferred_attribute: item?.attribute ?? null,
          ...item,
          id: `${tierItem.id}`,
        };
      }),
    };
  });

  return Response.json(
    {
      tierlist,
      tiers,
    },
    { status: 200 },
  );
}

export async function PATCH() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}

export async function HEAD() {
  return methodNotAllowed();
}

export async function OPTIONS() {
  return methodNotAllowed();
}
