import { getLocale, getTranslations } from "next-intl/server";
import { getSiteContent } from "@/server/queries/site-content";
import { DEFAULT_PRIVACY_POLICY } from "@/lib/privacy-policy";
import type { Locale } from "@/i18n/config";

function renderParagraphs(text: string) {
  return text.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => {
    const lines = paragraph.split("\n");
    const firstLine = lines[0]?.trim() ?? "";
    const body = lines.join("\n");

    if (firstLine.startsWith("## ")) {
      return (
        <h1 key={index} className="text-3xl font-semibold tracking-tight text-[var(--text)]">
          {firstLine.slice(3)}
        </h1>
      );
    }

    if (firstLine.startsWith("### ")) {
      return (
        <h2 key={index} className="pt-4 text-xl font-semibold text-[var(--text)]">
          {firstLine.slice(4)}
        </h2>
      );
    }

    return (
      <p key={index} className="whitespace-pre-wrap text-base leading-7 text-[var(--text-muted)]">
        {body}
      </p>
    );
  });
}

export default async function PrivacyPage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("privacy");
  const entries = await getSiteContent();
  const entry = entries.find((item) => item.key === "privacy");
  const text = entry?.text[locale] || DEFAULT_PRIVACY_POLICY[locale];
  const lastEdited = entry?.updatedAt
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(entry.updatedAt))
    : t("publishedDefault");

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="surface space-y-3 rounded-[var(--radius-lg)] p-5 sm:p-8">
        {renderParagraphs(text)}
        <p className="border-t border-[var(--border)] pt-4 text-sm text-[var(--text-muted)]">
          {t("lastEdited", { date: lastEdited })}
        </p>
      </div>
    </article>
  );
}
