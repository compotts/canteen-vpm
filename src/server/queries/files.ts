import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { fileDocuments } from "@/server/db/schema";
import type { FileDocument } from "@/lib/files";

type FileRow = typeof fileDocuments.$inferSelect;

export function formatFile(row: FileRow): FileDocument {
  return {
    id: row.id,
    originalName: row.originalName,
    blobUrl: row.blobUrl,
    contentType: row.contentType,
    size: row.size,
    isPublic: row.isPublic,
    uploadedBy: row.uploadedBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getFiles(publicOnly = false): Promise<FileDocument[]> {
  const rows = await db
    .select()
    .from(fileDocuments)
    .where(publicOnly ? eq(fileDocuments.isPublic, true) : undefined)
    .orderBy(desc(fileDocuments.createdAt), asc(fileDocuments.originalName));
  return rows.map(formatFile);
}

export async function getFile(id: string): Promise<FileRow | null> {
  const [row] = await db
    .select()
    .from(fileDocuments)
    .where(eq(fileDocuments.id, id))
    .limit(1);
  return row ?? null;
}
