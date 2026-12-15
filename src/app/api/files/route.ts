import { del, put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { fileDocuments } from "@/server/db/schema";
import { auditMutation } from "@/server/activity";
import { getAdminSessionInfo, requireAdmin, requireOwner, requireUserProfile } from "@/server/auth";
import { errorResponse, HttpError, json, noContent } from "@/server/http";
import { FILE_CONTENT_TYPES, isSupportedFileName, MAX_FILE_SIZE } from "@/lib/files";
import { formatFile, getFile, getFiles } from "@/server/queries/files";

const blobToken = (): string | undefined => process.env.BLOB_READ_WRITE_TOKEN;

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function getFileContentType(file: File): string {
  if (FILE_CONTENT_TYPES.includes(file.type as (typeof FILE_CONTENT_TYPES)[number])) {
    return file.type;
  }
  if (file.name.toLowerCase().endsWith(".csv")) return "text/csv";
  if (file.name.toLowerCase().endsWith(".pdf")) return "application/pdf";
  if (file.name.toLowerCase().endsWith(".xls")) return "application/vnd.ms-excel";
  return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
}

export async function GET(request: Request): Promise<Response> {
  try {
    const admin = await getAdminSessionInfo(request);
    if (admin?.permissions.includes("files")) return json(await getFiles());
    await requireUserProfile(request);
    return json(await getFiles(true));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const { username } = await requireAdmin(request, "files");
    const formData = await request.formData();
    const value = formData.get("file");
    if (!(value instanceof File)) throw new HttpError(400, "file is required");
    if (!isSupportedFileName(value.name))
      throw new HttpError(400, "supported file types are xlsx, xls, csv and pdf");
    if (value.size === 0) throw new HttpError(400, "empty file");
    if (value.size > MAX_FILE_SIZE)
      throw new HttpError(413, "file is larger than 10 MB");

    const contentType = getFileContentType(value);
    const blob = await put(`files/${crypto.randomUUID()}-${value.name}`, value, {
      access: "public",
      contentType,
      addRandomSuffix: false,
      token: blobToken(),
    });
    const [row] = await auditMutation(
      db
        .insert(fileDocuments)
        .values({
          originalName: value.name,
          blobUrl: blob.url,
          contentType,
          size: value.size,
          uploadedBy: username,
        })
        .returning(),
      {
        username,
        category: "admin",
        action: "file_upload",
        target: value.name,
        details: { contentType, size: value.size, url: blob.url },
      },
      request,
    );
    return json(formatFile(row), 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const { username } = await requireAdmin(request, "files");
    const body = await request.json().catch(() => ({}));
    if (typeof body.id !== "string" || typeof body.isPublic !== "boolean")
      throw new HttpError(400, "id and isPublic are required");
    const current = await getFile(body.id);
    if (!current) throw new HttpError(404, "file not found");
    const [row] = await auditMutation(
      db
        .update(fileDocuments)
        .set({ isPublic: body.isPublic, updatedAt: new Date() })
        .where(eq(fileDocuments.id, body.id))
        .returning(),
      {
        username,
        category: "admin",
        action: "file_visibility_update",
        target: body.id,
        details: { before: current.isPublic, after: body.isPublic },
      },
      request,
    );
    return json(formatFile(row));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const { username } = await requireOwner(request);
    const body = await request.json().catch(() => ({}));
    if (typeof body.id !== "string" || !body.id.trim())
      throw new HttpError(400, "file id is required");
    const current = await getFile(body.id);
    if (!current) throw new HttpError(404, "file not found");
    await auditMutation(
      db.delete(fileDocuments).where(eq(fileDocuments.id, body.id)),
      {
        username,
        category: "admin",
        action: "file_delete",
        target: body.id,
        details: { name: current.originalName, url: current.blobUrl },
      },
      request,
    );
    try {
      await del(current.blobUrl, { token: blobToken() });
    } catch {
      console.error("File blob deletion failed", { id: body.id });
    }
    return noContent();
  } catch (error) {
    return errorResponse(error);
  }
}
