"use client";

import {
  Check,
  ChevronDown,
  CircleAlert,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { type CSSProperties, useId, useState } from "react";

import { SourceBadge } from "@/components/SourceBadge";
import { getSectionIcon } from "@/components/section-icons";
import { pluralize } from "@/lib/format";
import type { PassportField, PassportSection } from "@/lib/types";

const COLLAPSED_FIELD_COUNT = 3;

function FieldValue({ field }: { field: PassportField }) {
  if (!field.value) {
    return <span className="field__empty">Нет данных</span>;
  }

  if (field.href) {
    return (
      <a className="field__link" href={field.href} rel="noreferrer noopener" target="_blank">
        <span>{field.value}</span>
        <ExternalLink aria-hidden="true" size={13} />
      </a>
    );
  }

  return <>{field.value}</>;
}

function FieldStatus({ field }: { field: PassportField }) {
  if (!field.aiGenerated) {
    return null;
  }

  return (
    <>
      <span
        className="status-chip status-chip--ai"
        title={
          field.verified
            ? "Значение заполнено автоматически и проверено человеком"
            : "Значение заполнено автоматически и требует проверки"
        }
      >
        <Sparkles aria-hidden="true" size={11} />
        ИИ
      </span>
      {field.verified ? (
        <span className="status-chip status-chip--verified">
          <Check aria-hidden="true" size={11} />
          Проверено
        </span>
      ) : (
        <span className="status-chip status-chip--review">
          <CircleAlert aria-hidden="true" size={11} />
          Проверить
        </span>
      )}
    </>
  );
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
            {field.source ? <SourceBadge source={field.source} compact /> : null}
            <FieldStatus field={field} />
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
  const Icon = getSectionIcon(section.id);
  const canExpand = section.fields.length > COLLAPSED_FIELD_COUNT;
  const visibleFields = expanded ? section.fields : section.fields.slice(0, COLLAPSED_FIELD_COUNT);
  const hiddenCount = section.fields.length - COLLAPSED_FIELD_COUNT;
  const style = { "--section-accent": `var(--accent-${section.accent}, var(--accent-slate))` } as CSSProperties;

  return (
    <article
      className={`section-card section-card--${section.accent}`}
      id={`section-${section.id}`}
      style={style}
    >
      <header className="section-card__top">
        <div className="section-card__identity">
          <span className="section-card__number">{section.number}</span>
          <span className="section-card__icon">
            <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
          </span>
        </div>
        <span className="section-card__percent">{section.completeness}%</span>
      </header>

      <div className="section-card__heading">
        <h3>{section.title}</h3>
        <p>{section.summary || "Описание раздела не указано."}</p>
      </div>

      <div
        aria-label={`Заполненность раздела: ${section.completeness}%`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={section.completeness}
        className="section-card__progress"
        role="progressbar"
      >
        <span style={{ width: `${section.completeness}%` }} />
      </div>

      {section.fields.length > 0 ? (
        <dl className="field-list" id={listId}>
          {visibleFields.map((field) => (
            <FieldRow field={field} key={field.id} />
          ))}
        </dl>
      ) : (
        <div className="section-card__empty">
          <CircleAlert aria-hidden="true" size={17} />
          <span>В ответе API нет полей для этого раздела.</span>
        </div>
      )}

      <footer className="section-card__footer">
        <span className="section-card__count">
          {section.fields.length}{" "}
          {pluralize(section.fields.length, ["поле", "поля", "полей"])}
        </span>
        {canExpand ? (
          <button
            aria-controls={listId}
            aria-expanded={expanded}
            className="section-card__toggle"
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
              className={expanded ? "section-card__chevron is-open" : "section-card__chevron"}
              size={16}
            />
          </button>
        ) : null}
      </footer>
    </article>
  );
}
