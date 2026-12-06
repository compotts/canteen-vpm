import { apiFetch } from "./client";
import type { Announcement, AnnouncementInput } from "@/lib/announcements";

export function loadAnnouncements(admin = false, signal?: AbortSignal) {
  return apiFetch<Announcement[]>(
    admin ? "/api/admin/announcements" : "/api/announcements",
    { cache: "no-store", signal }
  );
}

export function saveAnnouncement(input: AnnouncementInput) {
  return apiFetch<Announcement>("/api/admin/announcements", {
    method: "PUT",
    body: input,
  });
}

export function deleteAnnouncement(id: string) {
  return apiFetch<null>(
    `/api/admin/announcements?id=${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}

export function dismissAnnouncement(entry: Announcement) {
  return apiFetch<null>(
    `/api/announcements/${encodeURIComponent(entry.id)}/dismiss`,
    { method: "POST", body: { revision: entry.revision } }
  );
}
