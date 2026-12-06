export const ADMIN_PERMISSIONS = [
  "updates",
  "translations",
  "dishes",
  "photos",
  "allergens",
  "feedback",
  "logs",
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];
