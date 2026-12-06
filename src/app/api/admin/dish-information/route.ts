import { requireAdmin } from "@/server/auth";
import { errorResponse, parse, readJson, json } from "@/server/http";
import {
  getDishInformation,
  updateDishInformation,
} from "@/server/queries/dish-information";
import { dishInformationSchema } from "@/lib/validators";

export async function GET(request: Request): Promise<Response> {
  try {
    await requireAdmin(request, "allergens");
    return Response.json(await getDishInformation(), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request): Promise<Response> {
  try {
    const { username } = await requireAdmin(request, "allergens");
    const input = parse(dishInformationSchema, await readJson(request));
    return json(await updateDishInformation(input, username, request));
  } catch (error) {
    return errorResponse(error);
  }
}
