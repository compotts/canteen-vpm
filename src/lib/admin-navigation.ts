import type { AdminPermission } from "./permissions";

export const ADMIN_SECTIONS = [
  { id: "logs", permission: "logs", label: "admin.tabs.logs" },
  { id: "updates", permission: "updates", label: "admin.tabs.updates" },
  {
    id: "announcements",
    permission: "updates",
    label: "announcements.admin.tab",
  },
  { id: "content", permission: "updates", label: "admin.tabs.content" },
  {
    id: "translations",
    permission: "translations",
    label: "admin.tabs.dishes",
  },
  { id: "allergens", permission: "allergens", label: "admin.tabs.allergens" },
  { id: "photos", permission: "photos", label: "admin.tabs.photos" },
  { id: "files", permission: "files", label: "admin.tabs.files" },
  { id: "feedback", permission: "feedback", label: "admin.tabs.feedback" },
  { id: "admins", permission: null, label: "admin.tabs.admins" },
] as const satisfies readonly {
  id: string;
  permission: AdminPermission | null;
  label: string;
}[];

export type AdminSection = (typeof ADMIN_SECTIONS)[number]["id"];

export function isAdminSection(value: string): value is AdminSection {
  return ADMIN_SECTIONS.some((section) => section.id === value);
}
