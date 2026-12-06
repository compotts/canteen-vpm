import { eq, isNull, and, sql } from "drizzle-orm";
import { db } from "@/server/db";
import { dishInformation } from "@/server/db/schema";
import { getDishes } from "./dishes";
import { getTranslations } from "./translations";
import { auditMutation } from "@/server/activity";
import { normalizeDishName } from "@/lib/text";
import {
  EMPTY_DISH_TEXT,
  type DishInformation,
  type DishInformationInput,
} from "@/lib/allergens";
import { HttpError } from "@/server/http";

export async function getDishInformation(): Promise<DishInformation[]> {
  const [dishes, translations, information] = await Promise.all([
    getDishes(),
    getTranslations(),
    db.select().from(dishInformation),
  ]);
  const saved = new Map(information.map((row) => [row.dishKey, row]));
  const entries = new Map<string, DishInformation>();
  for (const dish of [...dishes, ...translations]) {
    const key = normalizeDishName(dish.name);
    if (!key) continue;
    const previous = entries.get(key);
    const row = saved.get(key);
    entries.set(key, {
      key,
      name: dish.name,
      nameRu: dish.nameRu || previous?.nameRu || null,
      nameEn: dish.nameEn || previous?.nameEn || null,
      allergens: row?.allergens ?? null,
      ingredients: row?.ingredients ?? { ...EMPTY_DISH_TEXT },
      allergenNotes: row?.allergenNotes ?? {},
      updatedAt: row?.updatedAt.toISOString() ?? null,
    });
  }
  return [...entries.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "lt")
  );
}

export async function updateDishInformation(
  input: DishInformationInput,
  username: string,
  request: Request
): Promise<DishInformation> {
  const key = normalizeDishName(input.key);
  const existing = (await getDishInformation()).find(
    (entry) => entry.key === key
  );
  if (!existing) throw new HttpError(404, "dish not found");
  if (existing.updatedAt !== input.updatedAt)
    throw new HttpError(409, "dish information changed", {
      code: "dish_information_changed",
    });
  const [row] = await auditMutation(
    db
      .insert(dishInformation)
      .values({
        dishKey: key,
        allergens: input.allergens,
        ingredients: input.ingredients,
        allergenNotes: input.allergenNotes,
        updatedBy: username,
      })
      .onConflictDoUpdate({
        target: dishInformation.dishKey,
        set: {
          allergens: input.allergens,
          ingredients: input.ingredients,
          allergenNotes: input.allergenNotes,
          updatedBy: username,
          updatedAt: sql`greatest(clock_timestamp(), ${dishInformation.updatedAt} + interval '1 millisecond')`,
        },
        setWhere: input.updatedAt
          ? eq(dishInformation.updatedAt, new Date(input.updatedAt))
          : and(
              isNull(dishInformation.updatedAt),
              eq(dishInformation.dishKey, key)
            ),
      })
      .returning(),
    {
      username,
      category: "admin",
      action: "dish_information_update",
      target: key,
      details: { ...input, name: existing.name },
    },
    request
  );
  if (!row)
    throw new HttpError(409, "dish information changed", {
      code: "dish_information_changed",
    });
  return {
    ...existing,
    allergens: row.allergens,
    ingredients: row.ingredients,
    allergenNotes: row.allergenNotes,
    updatedAt: row.updatedAt.toISOString(),
  };
}
