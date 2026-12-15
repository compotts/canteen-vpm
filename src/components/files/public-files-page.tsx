"use client";

import { useEffect, useState } from "react";
import { FileArchive, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { loadFiles } from "@/lib/api/files";
import type { FileDocument } from "@/lib/files";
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
        <div className="flex justify-center p-10 text-[var(--text-muted)]"><LoaderCircle className="animate-spin" /></div>
      ) : error ? (
        <p className="surface rounded-[var(--radius-lg)] p-6 text-sm text-[var(--danger)]">{t("loadError")}</p>
      ) : files.length === 0 ? (
        <div className="surface rounded-[var(--radius-lg)] p-8 text-center text-sm text-[var(--text-muted)]">{t("emptyPublic")}</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {files.map((file) => (
            <button key={file.id} type="button" onClick={() => setSelected(file)} className="surface flex items-center gap-3 rounded-[var(--radius-lg)] p-4 text-left transition hover:-translate-y-0.5">
              <FileArchive size={24} className="shrink-0 text-[var(--accent)]" />
              <span className="min-w-0">
                <strong className="block break-words text-[var(--text)]">{file.originalName}</strong>
                <small className="mt-1 block text-[var(--text-muted)]">{t("open")}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
