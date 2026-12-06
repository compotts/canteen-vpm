import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { announcements } from "@/server/db/schema";
import { auditMutation } from "@/server/activity";
import {
  formatAnnouncement,
  getAnnouncements,
} from "@/server/queries/announcements";
import {
  errorResponse,
  HttpError,
  json,
  noContent,
  parse,
  readJson,
} from "@/server/http";
import { announcementSchema } from "@/lib/validators";

export async function GET(request: Request): Promise<Response> {
  try {
    await requireAdmin(request, "updates");
    return Response.json(await getAnnouncements(), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request): Promise<Response> {
  try {
    const { username } = await requireAdmin(request, "updates");
    const input = parse(announcementSchema, await readJson(request));
    const id = input.id ?? crypto.randomUUID();
    const values = {
      title: input.title,
      text: input.text,
      active: input.active,
      updatedBy: username,
      revision: crypto.randomUUID(),
      updatedAt: new Date(),
    };
    const mutation = input.id
      ? db
          .update(announcements)
          .set(values)
          .where(
            and(
              eq(announcements.id, input.id),
              eq(announcements.revision, input.revision!)
            )
          )
          .returning()
      : db
          .insert(announcements)
          .values({ ...values, id })
          .returning();
    const [row] = await auditMutation(
      mutation,
      {
        username,
        category: "admin",
        action: input.id ? "announcement_update" : "announcement_create",
        target: id,
        details: input,
      },
      request
    );
    if (!row) throw new HttpError(409, "announcement changed");
    return json(formatAnnouncement(row));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const { username } = await requireAdmin(request, "updates");
    const id = parse(z.uuid(), new URL(request.url).searchParams.get("id"));
    await auditMutation(
      db.delete(announcements).where(eq(announcements.id, id)),
      {
        username,
        category: "admin",
        action: "announcement_delete",
        target: id,
        details: {},
      },
      request
    );
    return noContent();
  } catch (error) {
    return errorResponse(error);
  }
}
