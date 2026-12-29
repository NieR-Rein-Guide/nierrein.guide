import { Colors, EmbedBuilder } from "discord.js";
import { env } from "../../../../env";
import { discordWebhook } from "@libs/webhook";
import { format } from "date-fns";

const STRAPI_EVENT_TYPES = {
  record: {
    color: Colors.Blurple,
  },
  fate_board: {
    color: Colors.Blue,
  },
  premium_summons: {
    color: Colors.Purple,
  },
  weekly_summons: {
    color: Colors.DarkPurple,
  },
  monthly_summons: {
    color: Colors.DarkPurple,
  },
  abyss_tower: {
    color: Colors.DarkBlue,
  },
  variation: {
    color: Colors.Green,
  },
  anecdote: {
    color: Colors.Yellow,
  },
  campaign: {
    color: Colors.White,
  },
};

const ALLOW = "POST";

function methodNotAllowed(): Response {
  return Response.json(
    { message: "Method Not Allowed" },
    { status: 405, headers: { Allow: ALLOW } },
  );
}

export async function POST(request: Request) {
  try {
    const event = await request.json();
    const entry = event.entry;

    if (!env.DISCORD_EVENTS_WEBHOOK_URL) {
      console.warn("Missing env var: DISCORD_EVENTS_WEBHOOK_URL");
      return Response.json(
        { error: "Missing DISCORD_EVENTS_WEBHOOK_URL" },
        { status: 500 },
      );
    }

    if (!event.model === "event") {
      console.warn("STRAPI: unsupported event type", event);
      return Response.json(
        { error: "Unsupported event type" },
        { status: 400 },
      );
    }

    const embed = new EmbedBuilder()
      .setTitle(`We published a new guide for: ${entry.title}`)
      .setURL(`https://nierrein.guide/event/${entry.slug}`)
      .setImage(entry.image.url)
      .setTimestamp(new Date(entry.updatedAt))
      .setColor(STRAPI_EVENT_TYPES[entry.type].color ?? Colors.Blurple);

    const startDate = format(new Date(entry.start_date), "d MMM yyyy");
    const endDate = format(new Date(entry.end_date), "d MMM yyyy");
    let description = `Event period: ${startDate} - ${endDate}`;

    if (entry.gems > 0) {
      description += `\nTotal gems obtainable: <:gem:1069908865891704842> ${entry.gems}`;
    }

    embed.setDescription(description);

    await discordWebhook.send({
      embeds: [embed],
    });

    return Response.json(entry, { status: 200 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  return methodNotAllowed();
}

export async function PUT() {
  return methodNotAllowed();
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
