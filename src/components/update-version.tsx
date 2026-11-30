import {
  updateVersionColor,
  type UpdateVersionColor,
} from "@/lib/update-version";

export function UpdateVersion({
  version,
  color,
}: {
  version: string;
  color?: UpdateVersionColor;
}) {
  return (
    <span className="update-version" data-color={updateVersionColor(color)}>
      {version}
    </span>
  );
}
