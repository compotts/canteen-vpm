"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Save, X } from "lucide-react";
import { AllergenIcon } from "@/components/allergen-icon";
import {
  ALLERGENS,
  EMPTY_DISH_TEXT,
  type Allergen,
  type DishInformation,
} from "@/lib/allergens";
import { saveDishInformation } from "@/lib/api/dish-information";
import { ApiError } from "@/lib/api/client";

const inputClass =
  "w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text)]";
const LANGUAGES = ["lt", "ru", "en"] as const;

export function DishInformationEditor({
  entry,
  onSave,
  onClose,
}: {
  entry: DishInformation;
  onSave: (entry: DishInformation) => void;
  onClose: () => void;
}) {
  const t = useTranslations("dishDatabase");
  const a = useTranslations("design.allergens");
  const [allergens, setAllergens] = useState<Allergen[]>(entry.allergens ?? []);
  const [reviewed, setReviewed] = useState(entry.allergens !== null);
  const [ingredients, setIngredients] = useState({ ...entry.ingredients });
  const [notes, setNotes] = useState({ ...entry.allergenNotes });
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const saved = await saveDishInformation({
        key: entry.key,
        allergens: reviewed
          ? ALLERGENS.filter((key) => allergens.includes(key))
          : null,
        ingredients,
        allergenNotes: reviewed
          ? Object.fromEntries(
              allergens
                .filter((key) => notes[key])
                .map((key) => [key, notes[key]])
            )
          : {},
        updatedAt: entry.updatedAt,
      });
      onSave(saved);
    } catch (error) {
      setError(
        error instanceof ApiError && error.status === 409
          ? t("conflict")
          : t("saveError")
      );
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="dish-information-editor surface rounded-[var(--radius-lg)] p-4 mb-6 space-y-5"
    >
      <div className="flex justify-between gap-3 items-start">
        <div className="min-w-0">
          <h2 className="m-0 text-lg font-semibold break-words">
            {entry.name}
          </h2>
          <p className="m-0 mt-2 text-xs text-[var(--text-muted)]">
            {t("editorHint")}
          </p>
        </div>
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          aria-label={t("cancel")}
          className="p-2 shrink-0 rounded-lg hover:bg-[var(--hover)]"
        >
          <X size={18} />
        </button>
      </div>
      <fieldset
        disabled={submitting}
        className="space-y-5 min-w-0 border-0 p-0 m-0"
      >
        <div>
          <h3 className="m-0 mb-3 text-sm font-semibold">{t("ingredients")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {LANGUAGES.map((language) => (
              <label key={language} className="block min-w-0 text-xs space-y-2">
                <span>{t(`languages.${language}`)}</span>
                <textarea
                  className={inputClass}
                  rows={4}
                  maxLength={8000}
                  value={ingredients[language] ?? ""}
                  onChange={(event) =>
                    setIngredients((previous) => ({
                      ...previous,
                      [language]: event.target.value,
                    }))
                  }
                />
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={(event) => setReviewed(event.target.checked)}
              className="mt-1"
            />
            <span>{t("reviewed")}</span>
          </label>
          <p className="m-0 mt-2 text-xs text-[var(--text-muted)]">
            {t("reviewedHint")}
          </p>
        </div>
        <fieldset
          disabled={!reviewed}
          className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0 border-0 p-0 m-0"
        >
          <legend className="mb-3 text-sm font-semibold">
            {t("allergens")}
          </legend>
          {ALLERGENS.map((allergen) => (
            <label
              key={allergen}
              className={`flex items-center gap-2 rounded-lg border p-3 text-xs ${
                allergens.includes(allergen)
                  ? "border-[var(--accent)] bg-[var(--hover)]"
                  : "border-[var(--border)]"
              }`}
            >
              <input
                type="checkbox"
                checked={allergens.includes(allergen)}
                onChange={(event) =>
                  setAllergens((previous) =>
                    event.target.checked
                      ? [...previous, allergen]
                      : previous.filter((value) => value !== allergen)
                  )
                }
              />
              <AllergenIcon allergen={allergen} />
              <span>{a(allergen)}</span>
            </label>
          ))}
        </fieldset>
        {reviewed && allergens.length > 0 && (
          <div className="space-y-2">
            <h3 className="m-0 text-sm font-semibold">{t("notes")}</h3>
            <p className="m-0 text-xs text-[var(--text-muted)]">
              {t("notesHint")}
            </p>
            {ALLERGENS.filter((allergen) => allergens.includes(allergen)).map(
              (allergen) => (
                <details
                  key={allergen}
                  className="rounded-lg border border-[var(--border)] p-3"
                >
                  <summary className="cursor-pointer text-sm">
                    {a(allergen)}
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                    {LANGUAGES.map((language) => (
                      <label
                        key={language}
                        className="block min-w-0 text-xs space-y-2"
                      >
                        <span>{t(`languages.${language}`)}</span>
                        <textarea
                          className={inputClass}
                          rows={3}
                          maxLength={8000}
                          value={notes[allergen]?.[language] ?? ""}
                          onChange={(event) =>
                            setNotes((previous) => ({
                              ...previous,
                              [allergen]: {
                                ...EMPTY_DISH_TEXT,
                                ...previous[allergen],
                                [language]: event.target.value,
                              },
                            }))
                          }
                        />
                      </label>
                    ))}
                  </div>
                </details>
              )
            )}
          </div>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] text-[var(--btn-primary-color)] px-4 py-2 text-sm disabled:opacity-50"
        >
          <Save size={16} />
          {t(submitting ? "saving" : "save")}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          className="rounded-full bg-[var(--hover)] px-4 py-2 text-sm"
        >
          {t("cancel")}
        </button>
      </div>
    </form>
  );
}
