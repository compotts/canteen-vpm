import type { Allergen } from "@/lib/allergens";
import type { UpdateText } from "@/types/api";
import type { UpdateVersionColor } from "@/lib/update-version";
import {
  index,
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { desc, sql } from "drizzle-orm";
import type { ArchivedMenuSection } from "@/lib/menu-archive";
import type { AdminPermission } from "@/lib/permissions";
import type {
  ActivityAction,
  ActivityCategory,
  ActivityStatus,
} from "@/lib/activity";

export type OrderItem = {
  id: number | string;
  name: string;
  weight: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
};

export const activityLogs = pgTable(
  "activity_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    username: text("username").notNull(),
    category: text("category").$type<ActivityCategory>().notNull(),
    action: text("action").$type<ActivityAction>().notNull(),
    status: text("status").$type<ActivityStatus>().notNull().default("success"),
    target: text("target"),
    details: jsonb("details")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true, precision: 3 })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("activity_logs_created_at_id_idx").on(
      desc(table.createdAt),
      desc(table.id)
    ),
    index("activity_logs_category_created_at_idx").on(
      table.category,
      desc(table.createdAt)
    ),
    index("activity_logs_username_created_at_idx").on(
      table.username,
      desc(table.createdAt)
    ),
  ]
);

export const dishes = pgTable("dishes", {
  id: text("id").primaryKey(),
  category: text("category").notNull(),
  nameLt: text("name_lt").notNull(),
  nameRu: text("name_ru"),
  nameEn: text("name_en"),
  weight: text("weight"),
  priceStudent: numeric("price_student", { precision: 10, scale: 2 }),
  priceTeacher: numeric("price_teacher", { precision: 10, scale: 2 }),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const translations = pgTable("translations", {
  id: serial("id").primaryKey(),
  nameLt: text("name_lt").notNull(),
  nameRu: text("name_ru"),
  nameEn: text("name_en"),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const userFavorites = pgTable(
  "user_favorites",
  {
    username: text("username").notNull(),
    dishKey: text("dish_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      name: "user_favorites_pkey",
      columns: [table.username, table.dishKey],
    }),
  ]
);

export const orderHistory = pgTable(
  "order_history",
  {
    id: text("id").primaryKey(),
    username: text("username").notNull(),
    menuDate: text("menu_date").notNull(),
    items: jsonb("items").$type<OrderItem[]>().notNull(),
    orderTotal: numeric("order_total", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("order_history_username_menu_date_key").on(
      table.username,
      table.menuDate
    ),
    index("order_history_username_created_at_idx").on(
      table.username,
      desc(table.createdAt)
    ),
  ]
);

export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").primaryKey(),
    username: text("username"),
    message: text("message").notNull(),
    ip: text("ip"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("feedback_created_at_idx").on(desc(table.createdAt))]
);

export const appUpdates = pgTable(
  "app_updates",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    username: text("username").notNull(),
    version: text("version"),
    versionColor: text("version_color")
      .$type<UpdateVersionColor>()
      .notNull()
      .default("gray"),
    dateLabel: text("date_label"),
    emoji: text("emoji"),
    textLt: text("text_lt"),
    textRu: text("text_ru"),
    textEn: text("text_en"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("app_updates_created_at_idx").on(desc(table.createdAt))]
);

export const admins = pgTable("admins", {
  username: text("username").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  permissions: jsonb("permissions").$type<AdminPermission[]>().notNull(),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const webPushSubscriptions = pgTable(
  "web_push_subscriptions",
  {
    id: uuid("id")
      .default(sql`gen_random_uuid()`)
      .primaryKey(),
    username: text("username").notNull(),
    locale: text("locale").notNull().default("ru"),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("web_push_subscriptions_endpoint_key").on(table.endpoint),
    index("web_push_subscriptions_username_idx").on(table.username),
  ]
);

export const fileDocuments = pgTable(
  "file_documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    originalName: text("original_name").notNull(),
    blobUrl: text("blob_url").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    isPublic: boolean("is_public").notNull().default(false),
    uploadedBy: text("uploaded_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("file_documents_created_at_idx").on(desc(table.createdAt))]
);

export const sentOrderReminders = pgTable(
  "sent_order_reminders",
  {
    id: uuid("id")
      .default(sql`gen_random_uuid()`)
      .primaryKey(),
    username: text("username").notNull(),
    menuDate: text("menu_date").notNull(),
    reminderKind: text("reminder_kind").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sent_order_reminders_user_date_kind_key").on(
      table.username,
      table.menuDate,
      table.reminderKind
    ),
    index("sent_order_reminders_menu_date_idx").on(table.menuDate),
  ]
);

export const dailyMenus = pgTable("daily_menus", {
  date: text("date").primaryKey(),
  sections: jsonb("sections").$type<ArchivedMenuSection[]>().notNull(),
  capturedAt: timestamp("captured_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  textLt: text("text_lt").notNull().default(""),
  textRu: text("text_ru").notNull().default(""),
  textEn: text("text_en").notNull().default(""),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const dishInformation = pgTable("dish_information", {
  dishKey: text("dish_key").primaryKey(),
  allergens: jsonb("allergens").$type<Allergen[] | null>(),
  ingredients: jsonb("ingredients")
    .$type<UpdateText>()
    .notNull()
    .default({ lt: "", ru: "", en: "" }),
  allergenNotes: jsonb("allergen_notes")
    .$type<Partial<Record<Allergen, UpdateText>>>()
    .notNull()
    .default({}),
  updatedBy: text("updated_by").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, precision: 3 })
    .notNull()
    .defaultNow(),
});

export const announcements = pgTable("announcements", {
  id: uuid("id").primaryKey().defaultRandom(),
  revision: uuid("revision").notNull().defaultRandom(),
  title: jsonb("title").$type<UpdateText>().notNull(),
  text: jsonb("text").$type<UpdateText>().notNull(),
  active: boolean("active").notNull().default(false),
  updatedBy: text("updated_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const announcementDismissals = pgTable(
  "announcement_dismissals",
  {
    username: text("username").notNull(),
    announcementId: uuid("announcement_id")
      .notNull()
      .references(() => announcements.id, { onDelete: "cascade" }),
    revision: uuid("revision").notNull(),
    dismissedAt: timestamp("dismissed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.username, table.announcementId] })]
);
