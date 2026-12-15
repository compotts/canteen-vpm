"use client";

import { useEffect, useState } from "react";
import { Download, FileArchive, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { loadFiles } from "@/lib/api/files";
import { formatFileSize, type FileDocument } from "@/lib/files";
import { FilePreview } from "./file-preview";

export function PublicFilesPage() {
  const t = useTranslations("files");
  const [files, setFiles] = useState<FileDocument[]>([]);
  const [selected, setSelected] = useState<FileDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadFiles()
      .then(setFiles)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="design-page space-y-5">
      <header>
        <h1 className="m-0 text-2xl font-semibold text-[var(--text)]">{t("publicTitle")}</h1>
        <p className="m-0 mt-2 text-sm text-[var(--text-muted)]">{t("publicSubtitle")}</p>
      </header>

      {selected && <FilePreview file={selected} />}

      {loading ? (
        <div className="flex justify-center p-10 text-[var(--text-muted)]">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : error ? (
        <p className="surface m-0 rounded-[var(--radius-lg)] p-6 text-sm text-[var(--accent-orange-dark)]">
          {t("loadError")}
        </p>
      ) : files.length === 0 ? (
        <div className="surface rounded-[var(--radius-lg)] p-8 text-center text-sm text-[var(--text-muted)]">
          {t("emptyPublic")}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {files.map((file) => (
            <article
              key={file.id}
              className="surface flex min-w-0 items-center gap-3 rounded-[var(--radius-lg)] p-4 transition hover:border-[var(--accent)]/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                <FileArchive size={22} aria-hidden="true" />
              </span>
              <button
                type="button"
                onClick={() => setSelected(file)}
                className="min-w-0 flex-1 text-left"
              >
                <strong className="block truncate font-semibold text-[var(--text)]" title={file.originalName}>
                  {file.originalName}
                </strong>
                <span className="mt-1 block text-xs text-[var(--text-muted)]">
                  {formatFileSize(file.size)} · {t("open")}
                </span>
              </button>
              <a
                href={`/api/files/${file.id}/download`}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
                aria-label={t("download")}
                title={t("download")}
              >
                <Download size={16} />
              </a>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
