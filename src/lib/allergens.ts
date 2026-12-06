import type { UpdateText } from "@/types/api";

export const ALLERGENS = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soybeans",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs",
] as const;

export type Allergen = (typeof ALLERGENS)[number];
export type DishInformation = {
  key: string;
  name: string;
  nameRu: string | null;
  nameEn: string | null;
  allergens: Allergen[] | null;
  ingredients: UpdateText;
  allergenNotes: Partial<Record<Allergen, UpdateText>>;
  updatedAt: string | null;
};

export type DishInformationInput = Pick<
  DishInformation,
  "key" | "allergens" | "ingredients" | "allergenNotes" | "updatedAt"
>;

export const EMPTY_DISH_TEXT: UpdateText = { lt: "", ru: "", en: "" };
