import { requireIdentity } from "@/server/auth";
import { errorResponse } from "@/server/http";
import { getUserAnnouncements } from "@/server/queries/announcements";

export async function GET(request: Request): Promise<Response> {
  try {
    const username = await requireIdentity(request);
    return Response.json(await getUserAnnouncements(username), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
