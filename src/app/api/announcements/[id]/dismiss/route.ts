import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireIdentity } from "@/server/auth";
import { db } from "@/server/db";
import { announcements, announcementDismissals } from "@/server/db/schema";
import {
  errorResponse,
  HttpError,
  noContent,
  parse,
  readJson,
} from "@/server/http";
import { announcementDismissSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const username = await requireIdentity(request);
    const id = parse(z.uuid(), (await context.params).id);
    const { revision } = parse(
      announcementDismissSchema,
      await readJson(request)
    );
    const [current] = await db
      .select({ revision: announcements.revision })
      .from(announcements)
      .where(and(eq(announcements.id, id), eq(announcements.active, true)))
      .limit(1);
    if (!current) throw new HttpError(404, "announcement not found");
    if (current.revision !== revision)
      throw new HttpError(409, "announcement changed");
    await db
      .insert(announcementDismissals)
      .values({ username, announcementId: id, revision })
      .onConflictDoUpdate({
        target: [
          announcementDismissals.username,
          announcementDismissals.announcementId,
        ],
        set: { revision, dismissedAt: new Date() },
      });
    return noContent();
  } catch (error) {
    return errorResponse(error);
  }
}
