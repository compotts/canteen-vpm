"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";

export function DesignProjectTeam() {
  const t = useTranslations("design.projectTeam");
  const titleId = useId();

  return (
    <section className="design-project-team" aria-labelledby={titleId}>
      <h3 id={titleId}>
        FOOD DATA LAB <span aria-hidden="true">·</span> {t("title")}
      </h3>
      <dl className="design-project-team-stats">
        <div>
          <dt>{t("students")}</dt>
          <dd>05</dd>
        </div>
        <div>
          <dt>{t("teachers")}</dt>
          <dd>02</dd>
        </div>
        <div>
          <dt>{t("idea")}</dt>
          <dd>01</dd>
        </div>
      </dl>
      <div className="design-project-team-mission">
        <p>{t("mission")}</p>
        <span>{t("fields")}</span>
      </div>
    </section>
  );
}
