import { ALLERGENS, type Allergen } from "@/lib/allergens";

export type DesignAllergen = Allergen;
export type DesignCategory = "all" | "main" | "sides" | "salads" | "soups";

export type DesignDish = {
  id: string;
  sourceId: number;
  sourceName: string;
  category: Exclude<DesignCategory, "all">;
  photo: string;
  grams: number | null;
  name?: string;
  weightLabel?: string;
  cents: number;
  allergens: DesignAllergen[] | null;
};

export const DESIGN_CATEGORIES: DesignCategory[] = [
  "all",
  "main",
  "sides",
  "salads",
  "soups",
];
export const DESIGN_ALLERGENS = ALLERGENS;
