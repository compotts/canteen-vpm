import type { UpdateVersionColor } from "@/lib/update-version";
import { apiFetch } from "./client";
import type { AppUpdate, UpdateText } from "@/types/api";

export type UpdateInput = {
  id?: string;
  version: string | null;
  versionColor?: UpdateVersionColor;
  dateLabel: string | null;
  emoji: string | null;
  text: UpdateText;
};

export function loadUpdates(signal?: AbortSignal): Promise<AppUpdate[]> {
  return apiFetch<AppUpdate[]>("/api/updates", { cache: "no-store", signal });
}

export function createUpdate(payload: UpdateInput): Promise<AppUpdate> {
  return apiFetch<AppUpdate>("/api/updates", { method: "POST", body: payload });
}

export function updateUpdate(payload: UpdateInput): Promise<AppUpdate> {
  return apiFetch<AppUpdate>("/api/updates", {
    method: "PATCH",
    body: payload,
  });
}

export function deleteUpdate(id: string): Promise<null> {
  return apiFetch<null>(`/api/updates?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
