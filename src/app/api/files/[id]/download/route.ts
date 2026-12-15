import { getAdminSessionInfo, requireUserProfile } from "@/server/auth";
import { errorResponse, HttpError } from "@/server/http";
import { getFile } from "@/server/queries/files";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

function contentDisposition(filename: string): string {
  const fallback = filename.replace(/[^a-zA-Z0-9._-]/g, "_") || "download";
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

export async function GET(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const { id } = await context.params;
    const file = await getFile(id);
    if (!file) throw new HttpError(404, "file not found");

    const admin = await getAdminSessionInfo(request);
    const canSeePrivate = Boolean(admin?.permissions.includes("files"));
    if (!canSeePrivate) {
      await requireUserProfile(request);
      if (!file.isPublic) throw new HttpError(404, "file not found");
    }

    const upstream = await fetch(file.blobUrl, { cache: "no-store" });
    if (!upstream.ok || !upstream.body) {
      throw new HttpError(502, "file download failed");
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": file.contentType,
        "Content-Length": String(file.size),
        "Content-Disposition": contentDisposition(file.originalName),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
