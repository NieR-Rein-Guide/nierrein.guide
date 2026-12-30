import prisma from "@libs/prisma";
import slug from "slugg";
import { uid } from "uid";

const ALLOW = "POST";

function methodNotAllowed(): Response {
  return Response.json(
    { message: "Method Not Allowed" },
    { status: 405, headers: { Allow: ALLOW } },
  );
}

export async function POST(request: Request) {
  /**
   * POST NEW TIERLIST
   */
  try {
    const body = await request.json();
    const { title, description, type, slots, attribute } = body.loadout;

    if (!title || !type || !attribute || !slots.some((slot) => slot.costume)) {
      return Response.json(
        {
          error: 'Missing either "title", "type" or "slots" key.',
        },
        { status: 400 },
      );
    }

    const result = await prisma.nrg.loadouts.create({
      data: {
        title,
        slug: `${slug(title)}-${uid()}`,
        description,
        type,
        attribute,
        created_at: new Date(),
      },
    });

    await prisma.nrg.loadout_slots.createMany({
      data: slots.map((slot, index) => {
        const options = {
          loadoutId: result.loadout_id,
          slot_position: index,
          costume_id: slot?.costume?.costume_id ?? null,
          companion_id: slot?.companion?.companion_id ?? null,
          debris_id: slot?.debris?.debris_id ?? null,
        };

        slot.weapons.filter(Boolean).forEach((weapon, index) => {
          options[`weapon_${index + 1}_id`] = weapon.weapon_id;
        });

        slot.memoirs.filter(Boolean).forEach((memoir, index) => {
          options[`memoir_${index + 1}_id`] = memoir.memoir_id;
        });

        return options;
      }),
    });

    return Response.json(
      {
        loadout: result,
        slots: slots,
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
