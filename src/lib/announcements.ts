import type { UpdateText } from "@/types/api";

export type Announcement = {
  id: string;
  revision: string;
  title: UpdateText;
  text: UpdateText;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AnnouncementInput = Pick<
  Announcement,
  "title" | "text" | "active"
> & {
  id?: string;
  revision?: string;
};
