export const FILE_CONTENT_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
  "application/pdf",
] as const;

export const FILE_EXTENSIONS = [".xlsx", ".xls", ".csv", ".pdf"] as const;
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

export type FileContentType = (typeof FILE_CONTENT_TYPES)[number];
export type FileDocument = {
  id: string;
  originalName: string;
  blobUrl: string;
  contentType: string;
  size: number;
  isPublic: boolean;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
};

export function isSupportedFileName(name: string): boolean {
  const lower = name.toLowerCase();
  return FILE_EXTENSIONS.some((extension) => lower.endsWith(extension));
}

export function formatFileSize(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
