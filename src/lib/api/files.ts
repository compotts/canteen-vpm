import { apiFetch } from "./client";
import type { FileDocument } from "@/lib/files";

export function loadFiles(): Promise<FileDocument[]> {
  return apiFetch<FileDocument[]>("/api/files", { cache: "no-store" });
}

export function uploadFile(file: File): Promise<FileDocument> {
  return apiFetch<FileDocument>("/api/files", {
    method: "POST",
    body: (() => {
      const formData = new FormData();
      formData.append("file", file);
      return formData;
    })(),
  });
}

export function setFileVisibility(
  id: string,
  isPublic: boolean,
): Promise<FileDocument> {
  return apiFetch<FileDocument>("/api/files", {
    method: "PATCH",
    body: { id, isPublic },
  });
}

export function deleteFile(id: string): Promise<null> {
  return apiFetch<null>("/api/files", {
    method: "DELETE",
    body: { id },
  });
}
