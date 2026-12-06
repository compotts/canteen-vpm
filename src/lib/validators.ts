import { ALLERGENS } from "./allergens";
import { UPDATE_VERSION_COLORS } from "./update-version";
import { SITE_CONTENT_KEYS } from "./site-content";
import { z } from "zod";
import { ADMIN_PERMISSIONS } from "./permissions";

const priceInput = z
  .union([z.number(), z.string()])
  .nullish()
  .transform((value) => {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  });

const optionalText = z
  .string()
  .trim()
  .nullish()
  .transform((value) => (value ? value : null));

export const dishCreateSchema = z.object({
  id: z.string().trim().min(1, "id, category and name are required"),
  category: z.string().trim().min(1, "id, category and name are required"),
  name: z.string().trim().min(1, "id, category and name are required"),
  nameRu: optionalText,
  nameEn: optionalText,
  weight: optionalText,
  priceStudent: priceInput,
  priceTeacher: priceInput,
});

export const dishUpdateSchema = z.object({
  id: z.string().trim().min(1, "id is required"),
  category: optionalText,
  name: optionalText,
  nameRu: optionalText,
  nameEn: optionalText,
  weight: optionalText,
  priceStudent: priceInput,
  priceTeacher: priceInput,
});

export const translationCreateSchema = z.object({
  name: z.string().trim().min(1, "name is required"),
  nameRu: optionalText,
  nameEn: optionalText,
});

export const translationUpdateSchema = z.object({
  id: z.coerce.number().int("id is required"),
  name: optionalText,
  nameRu: optionalText,
  nameEn: optionalText,
});

export const feedbackCreateSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "message is required")
    .max(4000, "message is too long"),
});

const updateTextSchema = z.object({
  lt: z.string().default(""),
  ru: z.string().default(""),
  en: z.string().default(""),
});

export const appUpdateCreateSchema = z.object({
  version: optionalText,
  versionColor: z.enum(UPDATE_VERSION_COLORS).default("gray"),
  dateLabel: optionalText,
  emoji: optionalText,
  text: updateTextSchema.default({ lt: "", ru: "", en: "" }),
});

export const appUpdatePatchSchema = z.object({
  id: z.string().trim().min(1, "id is required"),
  version: optionalText,
  versionColor: z.enum(UPDATE_VERSION_COLORS).optional(),
  dateLabel: optionalText,
  emoji: optionalText,
  text: updateTextSchema.nullish(),
});

const orderItemSchema = z.object({
  id: z.union([z.number(), z.string()]),
  name: z.string().default(""),
  weight: z.string().default(""),
  quantity: z.coerce.number().default(0),
  pricePerUnit: z.coerce.number().default(0),
  totalPrice: z.coerce.number().default(0),
});

export const orderSaveSchema = z.object({
  menuDate: z.string().trim().min(1, "menuDate is required"),
  items: z.array(orderItemSchema).default([]),
  orderTotal: z.coerce.number().default(0),
});

export const orderPatchSchema = z.object({
  menuDate: z.string().trim().min(1, "menuDate and itemId are required"),
  itemId: z.union([z.number(), z.string()]),
  nextQuantity: z.coerce.number().default(0),
});

export const photoTargetSchema = z.object({
  table: z.enum(["dishes", "translations"], {
    message: "table must be dishes or translations",
  }),
  id: z.string().trim().min(1, "id is required"),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, "password is required"),
});

const permissionList = z.array(z.enum(ADMIN_PERMISSIONS)).default([]);

const adminUsername = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "username is required")
  .max(64, "username is too long");

export const adminCreateSchema = z.object({
  username: adminUsername,
  permissions: permissionList,
  password: z
    .string()
    .min(8, "password must be at least 8 characters")
    .max(200)
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export const adminUpdateSchema = z.object({
  username: adminUsername,
  permissions: permissionList.optional(),
  password: z
    .string()
    .min(8, "password must be at least 8 characters")
    .max(200)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  regeneratePassword: z.boolean().optional(),
});

export const siteContentSchema = z.object({
  key: z.enum(SITE_CONTENT_KEYS),
  text: z.object({
    lt: z.string().trim().max(8000),
    ru: z.string().trim().max(8000),
    en: z.string().trim().max(8000),
  }),
});

const dishTextSchema = z.object({
  lt: z.string().trim().max(8000),
  ru: z.string().trim().max(8000),
  en: z.string().trim().max(8000),
});

export const dishInformationSchema = z
  .object({
    key: z.string().trim().min(1).max(1000),
    allergens: z
      .array(z.enum(ALLERGENS))
      .max(14)
      .refine((values) => new Set(values).size === values.length, {
        message: "duplicate allergens",
      })
      .nullable(),
    ingredients: dishTextSchema,
    allergenNotes: z.partialRecord(z.enum(ALLERGENS), dishTextSchema),
    updatedAt: z.iso.datetime().nullable(),
  })
  .refine(
    (input) =>
      Object.keys(input.allergenNotes).every((key) =>
        input.allergens?.includes(key as (typeof ALLERGENS)[number])
      ),
    { message: "notes must belong to selected allergens" }
  );

const announcementTextSchema = z.object({
  lt: z.string().trim().max(4000),
  ru: z.string().trim().max(4000),
  en: z.string().trim().max(4000),
});

export const announcementSchema = z
  .object({
    id: z.uuid().optional(),
    revision: z.uuid().optional(),
    title: z.object({
      lt: z.string().trim().max(160),
      ru: z.string().trim().max(160),
      en: z.string().trim().max(160),
    }),
    text: announcementTextSchema,
    active: z.boolean(),
  })
  .refine(
    (value) => Object.values(value.text).some((text) => text.length > 0),
    {
      message: "announcement text is required",
    }
  )
  .refine((value) => !value.id || Boolean(value.revision), {
    message: "announcement revision is required",
  });

export const announcementDismissSchema = z.object({ revision: z.uuid() });
