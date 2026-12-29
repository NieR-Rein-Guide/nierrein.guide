import { getCostume } from "@models/costume";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: Context) {
  const { id } = await context.params;

  try {
    if (!id) {
      return Response.json(
        {
          error: "Missing id.",
        },
        { status: 400 },
      );
    }

    const { costume } = await getCostume(Number(id));

    return Response.json(costume, { status: 200 });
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
