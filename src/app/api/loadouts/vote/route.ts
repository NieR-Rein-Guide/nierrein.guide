import prisma from "@libs/prisma";

const ALLOW = "POST";

function methodNotAllowed(): Response {
  return Response.json(
    { message: "Method Not Allowed" },
    { status: 405, headers: { Allow: ALLOW } },
  );
}

export async function POST(request: Request) {
  /**
   * VOTE FOR LOADOUT
   */
  try {
    const { loadout_id } = await request.json();

    if (!loadout_id) {
      return Response.json(
        {
          error: 'Missing "loadout_id".',
        },
        { status: 400 },
      );
    }

    const response = await prisma.nrg.loadouts.update({
      where: { loadout_id },
      data: { votes: { increment: 1 } },
    });

    return Response.json(response, { status: 200 });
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
