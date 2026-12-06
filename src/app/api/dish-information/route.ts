import { requireIdentity } from "@/server/auth";
import { errorResponse } from "@/server/http";
import { getDishInformation } from "@/server/queries/dish-information";

export async function GET(request: Request): Promise<Response> {
  try {
    await requireIdentity(request);
    return Response.json(await getDishInformation(), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
