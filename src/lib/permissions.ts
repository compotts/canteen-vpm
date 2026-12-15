export const ADMIN_PERMISSIONS = [
  "updates",
  "translations",
  "dishes",
  "photos",
  "files",
  "allergens",
  "feedback",
  "logs",
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];
