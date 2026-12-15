"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  Bell,
  Database,
  FileArchive,
  Image,
  Languages,
  LogOut,
  Megaphone,
  MessageSquare,
  NotebookText,
  ScrollText,
  ShieldCheck,
  ShieldX,
  Users,
} from "lucide-react";
import { useAdminSession } from "@/components/admin-session-provider";
import { LoadingScreen } from "@/components/loading-screen";
import { closeAdminSession } from "@/lib/api/admin";
import { ADMIN_SECTIONS, type AdminSection } from "@/lib/admin-navigation";
import { DishDatabase } from "@/components/dish-database";
import { AdminLogin } from "./admin-login";
import { AnnouncementsTab } from "./announcements-tab";
import { UpdatesTab } from "./updates-tab";
import { ContentTab } from "./content-tab";
import { TranslationsTab } from "./translations-tab";
import { PhotosTab } from "./photos-tab";
import { FeedbackTab } from "./feedback-tab";
import { AdminsTab } from "./admins-tab";
import { ActivityTab } from "./activity-tab";
import { FilesTab } from "./files-tab";
import { ErrorBanner } from "./error-banner";

const ICONS = {
  logs: ScrollText,
  updates: Bell,
  announcements: Megaphone,
  content: NotebookText,
  translations: Languages,
  allergens: Database,
  photos: Image,
  files: FileArchive,
  feedback: MessageSquare,
  admins: Users,
};

export function AdminView({ section }: { section?: AdminSection }) {
  const t = useTranslations();
  const router = useRouter();
  const { ready, isAdmin, isOwner, can, refresh, session } = useAdminSession();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <LoadingScreen />;
  if (!isAdmin) return <AdminLogin />;

  const visible = ADMIN_SECTIONS.filter((entry) =>
    entry.permission === null ? isOwner : can(entry.permission)
  );
  const active = section
    ? visible.find((entry) => entry.id === section)
    : visible[0];
  const ActiveIcon = active ? ICONS[active.id] : ShieldX;

  const signOut = async () => {
    if (leaving) return;
    setLeaving(true);
    setError(null);
    try {
      await closeAdminSession();
      await refresh();
    } catch {
      setError(t("admin.workspace.signOutError"));
    } finally {
      setLeaving(false);
    }
  };

  return (
    <section className="design-admin">
      <div className="design-admin-heading">
        <div>
          <p className="design-admin-eyebrow">
            <ShieldCheck size={15} />
            {t("admin.workspace.title")}
          </p>
          <p className="design-admin-account">
            {t("admin.workspace.account", {
              username: session?.username ?? "",
            })}
          </p>
        </div>
        <Link href="/" className="design-admin-back">
          <ArrowLeft size={16} />
          {t("admin.workspace.back")}
        </Link>
      </div>
      <ErrorBanner message={error} />
      <div className="design-admin-layout">
        <aside className="design-admin-sidebar">
          <nav aria-label={t("admin.workspace.sections")}>
            {visible.map((entry) => {
              const Icon = ICONS[entry.id];
              return (
                <Link
                  key={entry.id}
                  href={`/admin/${entry.id}`}
                  aria-current={active?.id === entry.id ? "page" : undefined}
                >
                  <Icon size={18} />
                  <span>{t(entry.label)}</span>
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            className="design-admin-signout"
            onClick={signOut}
            disabled={leaving}
          >
            <LogOut size={17} />
            {t("admin.auth.signOut")}
          </button>
        </aside>
        <div className="design-admin-content">
          <div className="design-admin-mobile-controls">
            {visible.length > 0 && (
              <label>
                <span>{t("admin.workspace.sections")}</span>
                <select
                  aria-label={t("admin.workspace.sections")}
                  value={active?.id ?? ""}
                  onChange={(event) =>
                    router.push(`/admin/${event.target.value}`)
                  }
                >
                  {!active && (
                    <option value="" disabled>
                      {t("admin.workspace.choose")}
                    </option>
                  )}
                  {visible.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {t(entry.label)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              className="design-admin-signout"
              onClick={signOut}
              disabled={leaving}
              aria-label={t("admin.auth.signOut")}
            >
              <LogOut size={18} />
            </button>
          </div>
          <header className="design-admin-section-heading">
            <span>
              <ActiveIcon size={22} />
            </span>
            <div>
              <h1>
                {active ? t(active.label) : t("admin.workspace.forbiddenTitle")}
              </h1>
              <p>
                {active
                  ? t(`admin.workspace.descriptions.${active.id}`)
                  : t(
                      section
                        ? "admin.workspace.forbidden"
                        : "admin.workspace.noPermissions"
                    )}
              </p>
            </div>
          </header>
          {!active ? (
            <div className="design-admin-empty" role="alert">
              <ShieldX size={32} />
              <p>
                {t(
                  section
                    ? "admin.workspace.forbidden"
                    : "admin.workspace.noPermissions"
                )}
              </p>
            </div>
          ) : (
            <div className="design-admin-panel" key={active.id}>
              {active.id === "announcements" && <AnnouncementsTab />}
              {active.id === "updates" && <UpdatesTab />}
              {active.id === "content" && <ContentTab />}
              {active.id === "translations" && <TranslationsTab />}
              {active.id === "allergens" && <DishDatabase editable />}
              {active.id === "photos" && <PhotosTab />}
              {active.id === "files" && <FilesTab />}
              {active.id === "feedback" && <FeedbackTab />}
              {active.id === "admins" && <AdminsTab />}
              {active.id === "logs" && <ActivityTab />}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
