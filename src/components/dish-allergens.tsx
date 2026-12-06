"use client";

import { useLocale, useTranslations } from "next-intl";
import { AllergenIcon } from "./allergen-icon";
import { pickTextByLang } from "@/lib/text";
import type { Allergen, DishInformation } from "@/lib/allergens";

export function DishAllergens({
  allergens,
  notes = {},
}: {
  allergens: Allergen[] | null;
  notes?: DishInformation["allergenNotes"];
}) {
  const t = useTranslations("design");
  const locale = useLocale();
  if (allergens === null) return <p>{t("unknownAllergens")}</p>;
  if (!allergens.length) return <p>{t("noDeclaredAllergens")}</p>;
  return (
    <div className="dish-allergen-details">
      {allergens.map((allergen) => {
        const note = pickTextByLang(notes[allergen], locale);
        return (
          <details key={allergen}>
            <summary>
              <AllergenIcon allergen={allergen} />
              <span>{t(`allergens.${allergen}`)}</span>
            </summary>
            <div>
              <p>{t(`allergenDescriptions.${allergen}`)}</p>
              {note && <p className="dish-allergen-note">{note}</p>}
            </div>
          </details>
        );
      })}
    </div>
  );
}
