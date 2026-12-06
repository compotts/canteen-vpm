"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Pencil, RefreshCw, Search } from "lucide-react";
import { loadDishInformation } from "@/lib/api/dish-information";
import { pickTextByLang } from "@/lib/text";
import type { DishInformation } from "@/lib/allergens";
import { DishAllergens } from "./dish-allergens";
import { DishInformationEditor } from "./admin/dish-information-editor";

export function DishDatabase({ editable = false }: { editable?: boolean }) {
  const t = useTranslations("dishDatabase");
  const locale = useLocale();
  const [entries, setEntries] = useState<DishInformation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<DishInformation | null>(null);
  const [page, setPage] = useState(0);
  const [saved, setSaved] = useState(false);
  const editor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadDishInformation(editable, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setEntries(data);
          setError(false);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [editable, retry]);

  const reload = () => {
    setLoading(true);
    setError(false);
    setRetry((value) => value + 1);
  };
  const query = search.trim().toLocaleLowerCase(locale);
  const visible = entries.filter((entry) => {
    const matchesSearch = [entry.name, entry.nameRu, entry.nameEn].some(
      (value) => value?.toLocaleLowerCase(locale).includes(query)
    );
    return (
      matchesSearch &&
      (filter === "all" ||
        (filter === "unknown"
          ? entry.allergens === null
          : filter === "noIngredients"
          ? !Object.values(entry.ingredients).some((value) => value?.trim())
          : entry.allergens?.includes(
              filter as NonNullable<DishInformation["allergens"]>[number]
            )))
    );
  });

  const pageCount = Math.max(1, Math.ceil(visible.length / 50));
  const currentPage = Math.min(page, pageCount - 1);
  const pageEntries = visible.slice(currentPage * 50, currentPage * 50 + 50);

  return (
    <section className="dish-database">
      <p className="dish-database-intro">
        {t(editable ? "adminIntro" : "intro")}
      </p>
      <p className="dish-database-disclaimer">{t("disclaimer")}</p>
      <div ref={editor} className="dish-information-anchor">
        {editing && (
          <DishInformationEditor
            key={`${editing.key}:${editing.updatedAt}`}
            entry={editing}
            onClose={() => setEditing(null)}
            onSave={(entry) => {
              setEntries((previous) =>
                previous.map((value) =>
                  value.key === entry.key ? entry : value
                )
              );
              setEditing(null);
              setSaved(true);
            }}
          />
        )}
      </div>
      {saved && <p role="status">{t("saved")}</p>}
      <div className="dish-database-toolbar">
        <label>
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder={t("search")}
            aria-label={t("search")}
          />
        </label>
        <select
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value);
            setPage(0);
          }}
          aria-label={t("filter")}
        >
          <option value="all">{t("all")}</option>
          <option value="unknown">{t("unknown")}</option>
          <option value="noIngredients">{t("noIngredients")}</option>
        </select>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          aria-label={t("refresh")}
        >
          <RefreshCw size={17} />
        </button>
      </div>
      {loading ? (
        <p role="status">{t("loading")}</p>
      ) : error ? (
        <div role="alert">
          <p>{t("loadError")}</p>
          <button type="button" onClick={reload}>
            {t("retry")}
          </button>
        </div>
      ) : (
        <>
          <p className="dish-database-count">
            {t("count", { count: visible.length, total: entries.length })}
          </p>
          <p className="dish-database-scroll-hint">{t("scrollHint")}</p>
          <div
            className="dish-database-scroll"
            role="region"
            aria-label={t("title")}
            tabIndex={0}
          >
            <table className="dish-database-table">
              <thead>
                <tr>
                  <th scope="col">{t("dish")}</th>
                  <th scope="col">{t("allergens")}</th>
                  <th scope="col">{t("ingredients")}</th>
                  {editable && (
                    <th scope="col">
                      <span className="sr-only">{t("edit")}</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {pageEntries.map((entry) => {
                  const name =
                    (locale === "ru"
                      ? entry.nameRu
                      : locale === "en"
                      ? entry.nameEn
                      : entry.name) || entry.name;
                  const ingredients = pickTextByLang(entry.ingredients, locale);
                  return (
                    <tr key={entry.key}>
                      <th scope="row">
                        <span>{name}</span>
                        {name !== entry.name && <small>{entry.name}</small>}
                      </th>
                      <td>
                        {entry.allergens === null ? (
                          <span>{t("unknown")}</span>
                        ) : (
                          <DishAllergens
                            allergens={entry.allergens}
                            notes={entry.allergenNotes}
                          />
                        )}
                      </td>
                      <td className="dish-database-ingredients">
                        {ingredients || t("notProvided")}
                      </td>
                      {editable && (
                        <td>
                          <button
                            type="button"
                            className="dish-database-edit"
                            onClick={() => {
                              setEditing(entry);
                              setSaved(false);
                              requestAnimationFrame(() =>
                                editor.current?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "start",
                                })
                              );
                            }}
                            aria-label={t("editDish", { name })}
                          >
                            <Pencil size={16} />
                            <span>{t("edit")}</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {!visible.length && (
                  <tr>
                    <td colSpan={editable ? 4 : 3}>{t("empty")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {pageCount > 1 && (
            <div className="dish-database-pagination">
              <button
                type="button"
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
              >
                {t("previous")}
              </button>
              <span>
                {t("page", { page: currentPage + 1, total: pageCount })}
              </span>
              <button
                type="button"
                disabled={currentPage === pageCount - 1}
                onClick={() => setPage(currentPage + 1)}
              >
                {t("next")}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
