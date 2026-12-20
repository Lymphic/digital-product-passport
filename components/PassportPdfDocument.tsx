import { forwardRef } from "react";

import { BrandMark } from "@/components/BrandMark";
import { formatDateTime } from "@/lib/format";
import type { AiBlock, AiConclusion, Passport, PassportField, SourceRef } from "@/lib/types";

interface PassportPdfDocumentProps {
  passport: Passport;
  conclusion: AiConclusion | null;
}

function sourceLine(source: SourceRef): string {
  const location = source.path && source.path !== source.label ? ` (${source.path})` : "";
  const commit = source.commit ? `, коммит ${source.commit}` : "";

  return `${source.label}${location}${commit}`;
}

function fieldStatus(field: PassportField): string | undefined {
  if (!field.aiGenerated) {
    return field.verified ? "Подтверждено" : undefined;
  }

  return field.verified ? "Заполнено ИИ, проверено" : "Заполнено ИИ, требуется проверка";
}

function PdfAiBlock({ block }: { block: AiBlock }) {
  if (block.type === "heading") {
    return <h3 className="pdf-ai__heading">{block.text}</h3>;
  }

  if (block.type === "list") {
    return (
      <ul className="pdf-ai__list">
        {block.items?.map((item, index) => (
          <li key={`${index}-${item}`}>{item}</li>
        ))}
      </ul>
    );
  }

  if (block.type === "callout") {
    return (
      <div className="pdf-ai__callout">
        <p>{block.text}</p>
      </div>
    );
  }

  return <p className="pdf-ai__paragraph">{block.text}</p>;
}

export const PassportPdfDocument = forwardRef<HTMLDivElement, PassportPdfDocumentProps>(
  function PassportPdfDocument({ passport, conclusion }, ref) {
    const { product, overview, sections, ai } = passport;
    const status = fieldStatus;

    return (
      <div aria-hidden="true" className="pdf-report" ref={ref}>
        <header className="pdf-cover">
          <div className="pdf-cover__top">
            <div className="pdf-cover__brand">
              <BrandMark size={28} />
              <span>Паспорт</span>
            </div>
            <span className="pdf-cover__kicker">Цифровой паспорт программного продукта</span>
          </div>

          <h1>{product.name}</h1>
          <p className="pdf-cover__tagline">{product.tagline}</p>

          <dl className="pdf-cover__info">
            <div>
              <dt>Версия</dt>
              <dd>
                {product.version}
                {product.build ? `, сборка ${product.build}` : ""}
              </dd>
            </div>
            <div>
              <dt>Правообладатель</dt>
              <dd>{product.owner}</dd>
            </div>
            <div>
              <dt>Лицензия</dt>
              <dd>{product.license}</dd>
            </div>
            <div>
              <dt>Репозиторий</dt>
              <dd>{product.repositoryUrl || "не указан"}</dd>
            </div>
          </dl>

          <div className="pdf-cover__score">
            <div className="pdf-cover__score-label">
              <span>Готовность к передаче</span>
              <strong>
                {overview.completeness}
                <small>%</small>
              </strong>
            </div>
            <span className="pdf-cover__score-copy">
              {overview.sectionsFilled} из {overview.sectionsTotal} разделов заполнено,{" "}
              {overview.fieldsFilled} из {overview.fieldsTotal} полей
            </span>
            <span className={`pdf-stamp pdf-stamp--${product.status}`}>{product.statusLabel}</span>
          </div>
        </header>

        {ai.preview ? (
          <section className="pdf-summary">
            <p className="pdf-label">Ключевой вывод</p>
            <p className="pdf-summary__text">{ai.preview}</p>
            {ai.highlights.length > 0 ? (
              <ul className="pdf-summary__list">
                {ai.highlights.map((highlight, index) => (
                  <li key={`${index}-${highlight}`}>{highlight}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        {conclusion ? (
          <section className="pdf-ai">
            <div className="pdf-ai__head">
              <p className="pdf-label">Полный текст</p>
              <h2>Аналитическое заключение</h2>
              <p className="pdf-ai__subtitle">{conclusion.title}</p>
              {conclusion.model || conclusion.generatedAt ? (
                <p className="pdf-ai__meta">
                  {[conclusion.model, conclusion.generatedAt ? formatDateTime(conclusion.generatedAt) : null]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
            </div>
            {conclusion.blocks.map((block, index) => (
              <PdfAiBlock block={block} key={`${block.type}-${index}`} />
            ))}
            {conclusion.sources.length > 0 ? (
              <p className="pdf-ai__sources">
                <strong>Источники заключения:</strong>{" "}
                {conclusion.sources.map((source) => source.label).join(", ")}
              </p>
            ) : null}
          </section>
        ) : null}

        {sections.map((section, index) => (
          <section
            className={`pdf-section${
              index === 0 || index === 3 ? " pdf-section--new-page" : ""
            }`}
            key={section.id}
          >
            <header className="pdf-section__head">
              <span className="pdf-section__number">{section.number}</span>
              <h2>{section.title}</h2>
              <span className="pdf-section__percent">{section.completeness}%</span>
            </header>
            {section.summary ? <p className="pdf-section__summary">{section.summary}</p> : null}
            <div className="pdf-section__fields">
              {section.fields.map((field) => {
                const statusText = status(field);

                return (
                  <div className="pdf-field" key={field.id}>
                    <div className="pdf-field__label">{field.label}</div>
                    <div className="pdf-field__body">
                      <div className={`pdf-field__value${field.value ? "" : " is-empty"}`}>
                        {field.value || "Нет данных"}
                      </div>
                      {field.source || statusText ? (
                        <div className="pdf-field__meta">
                          {field.source ? (
                            <span>
                              <b>Источник:</b> {sourceLine(field.source)}
                            </span>
                          ) : null}
                          {statusText ? (
                            <span className={field.aiGenerated && !field.verified ? "is-review" : undefined}>
                              {statusText}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <footer className="pdf-footer">
          <span>
            Документ сформирован автоматически на основании паспорта и данных ИИ. Автоматически
            заполненные значения требуют проверки человеком.
          </span>
          <span>
            {passport.id} · дата формирования {formatDateTime(passport.generatedAt)}
          </span>
        </footer>
      </div>
    );
  },
);
