import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/server/db";
import { announcements, announcementDismissals } from "@/server/db/schema";
import type { Announcement } from "@/lib/announcements";

type AnnouncementRow = typeof announcements.$inferSelect;

export function formatAnnouncement(row: AnnouncementRow): Announcement {
  return {
    id: row.id,
    revision: row.revision,
    title: row.title,
    text: row.text,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const rows = await db
    .select()
    .from(announcements)
    .orderBy(desc(announcements.createdAt));
  return rows.map(formatAnnouncement);
}

export async function getUserAnnouncements(
  username: string
): Promise<Announcement[]> {
  const rows = await db
    .select({ announcement: announcements })
    .from(announcements)
    .leftJoin(
      announcementDismissals,
      and(
        eq(announcementDismissals.username, username),
        eq(announcementDismissals.announcementId, announcements.id),
        eq(announcementDismissals.revision, announcements.revision)
      )
    )
    .where(
      and(
        eq(announcements.active, true),
        isNull(announcementDismissals.announcementId)
      )
    )
    .orderBy(desc(announcements.createdAt));
  return rows.map(({ announcement }) => formatAnnouncement(announcement));
}
