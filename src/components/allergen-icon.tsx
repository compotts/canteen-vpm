import {
  Bean,
  CircleDot,
  Egg,
  Fish,
  FlaskConical,
  Flower2,
  Flower,
  Leaf,
  Milk,
  Nut,
  Shell,
  Shrimp,
  Sprout,
  Wheat,
} from "lucide-react";
import type { Allergen } from "@/lib/allergens";

const ICONS = {
  gluten: Wheat,
  crustaceans: Shrimp,
  eggs: Egg,
  fish: Fish,
  peanuts: Bean,
  soybeans: Sprout,
  milk: Milk,
  nuts: Nut,
  celery: Leaf,
  mustard: Flower2,
  sesame: CircleDot,
  sulphites: FlaskConical,
  lupin: Flower,
  molluscs: Shell,
};

export function AllergenIcon({
  allergen,
  size = 16,
}: {
  allergen: Allergen;
  size?: number;
}) {
  const Icon = ICONS[allergen];
  return <Icon size={size} aria-hidden="true" />;
}
