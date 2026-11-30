export const UPDATE_VERSION_COLORS = [
  "gray",
  "green",
  "yellow",
  "red",
] as const;
export type UpdateVersionColor = (typeof UPDATE_VERSION_COLORS)[number];

export function updateVersionColor(value: unknown): UpdateVersionColor {
  return UPDATE_VERSION_COLORS.includes(value as UpdateVersionColor)
    ? (value as UpdateVersionColor)
    : "gray";
}

export function updateContent(text: string): {
  title: string | null;
  items: string[];
} {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const title =
    lines.length > 1 && lines[0].length <= 140 ? (lines.shift() ?? null) : null;
  return {
    title,
    items: lines.map((line) => line.replace(/^(?:[-•✓✔]|\d+[.)])\s+/, "")),
  };
}
