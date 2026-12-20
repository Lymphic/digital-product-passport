"use client";

import { ChevronDown, ExternalLink } from "lucide-react";
import { useId, useState } from "react";

import { pluralize } from "@/lib/format";
import type { PassportField, PassportSection } from "@/lib/types";

const COLLAPSED_FIELD_COUNT = 4;

function FieldValue({ field }: { field: PassportField }) {
  if (!field.value) {
    return <span className="field__empty">Нет данных</span>;
  }

  if (field.href) {
    return (
      <a className="field__link" href={field.href} rel="noreferrer noopener" target="_blank">
        <span>{field.value}</span>
        <ExternalLink aria-hidden="true" size={18} strokeWidth={1.5} />
      </a>
    );
  }

  return <>{field.value}</>;
}

function sourceTitle(field: PassportField): string | undefined {
  if (!field.source) {
    return undefined;
  }

  const parts = [field.source.label];

  if (field.source.path && field.source.path !== field.source.label) {
    parts.push(field.source.path);
  }

  if (field.source.commit) {
    parts.push(`коммит ${field.source.commit}`);
  }

  return parts.join(", ");
}

function FieldRow({ field }: { field: PassportField }) {
  const hasMeta = Boolean(field.source) || field.aiGenerated || Boolean(field.hint);

  return (
    <div className="field">
      <dt className="field__label">{field.label}</dt>
      <dd className="field__content">
        <div className="field__value">
          <FieldValue field={field} />
        </div>
        {field.hint ? <p className="field__hint">{field.hint}</p> : null}
        {hasMeta ? (
          <div className="field__meta">
            {field.source ? (
              <span className="field__source" title={sourceTitle(field)}>
                Источник: {field.source.label}
              </span>
            ) : null}
            {field.aiGenerated ? (
              <span
                className={`field__ai ${field.verified ? "is-verified" : "is-review"}`}
                title={
                  field.verified
                    ? "Значение заполнено автоматически и проверено человеком"
                    : "Значение заполнено автоматически и требует проверки"
                }
              >
                <span aria-hidden="true" className="field__dot" />
                {field.verified ? "ИИ · проверено" : "ИИ · требует проверки"}
              </span>
            ) : null}
          </div>
        ) : null}
      </dd>
    </div>
  );
}

interface SectionCardProps {
  section: PassportSection;
}

export function SectionCard({ section }: SectionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const headingId = useId();
  const canExpand = section.fields.length > COLLAPSED_FIELD_COUNT;
  const visibleFields = expanded ? section.fields : section.fields.slice(0, COLLAPSED_FIELD_COUNT);
  const hiddenCount = section.fields.length - COLLAPSED_FIELD_COUNT;

  return (
    <article aria-labelledby={headingId} className="dossier-section" id={`section-${section.id}`}>
      <header className="dossier-section__head">
        <div className="dossier-section__heading">
          <span className="dossier-section__number">{section.number}</span>
          <h3 id={headingId}>{section.title}</h3>
        </div>
        <div className="dossier-section__meta">
          <span>{section.completeness}%</span>
          <span>
            {section.fields.length}{" "}
            {pluralize(section.fields.length, ["поле", "поля", "полей"])}
          </span>
        </div>
      </header>

      <p className="dossier-section__summary">
        {section.summary || "Описание раздела не указано"}
      </p>

      <div
        aria-label={`Заполненность раздела: ${section.completeness}%`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={section.completeness}
        className="dossier-section__meter"
        role="progressbar"
      >
        <span style={{ width: `${section.completeness}%` }} />
      </div>

      {section.fields.length > 0 ? (
        <>
          <dl className="field-grid" id={listId}>
            {visibleFields.map((field) => (
              <FieldRow field={field} key={field.id} />
            ))}
          </dl>

          {canExpand ? (
            <button
              aria-controls={listId}
              aria-expanded={expanded}
              className="dossier-section__toggle"
              onClick={() => setExpanded((current) => !current)}
              type="button"
            >
              <span>
                {expanded
                  ? "Свернуть"
                  : `Ещё ${hiddenCount} ${pluralize(hiddenCount, ["поле", "поля", "полей"])}`}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={expanded ? "is-open" : undefined}
                size={18}
                strokeWidth={1.5}
              />
            </button>
          ) : null}
        </>
      ) : (
        <p className="dossier-section__empty">В ответе API нет полей для этого раздела</p>
      )}
    </article>
  );
}
