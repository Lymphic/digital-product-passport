import { forwardRef } from "react";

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
              <span className="pdf-cover__mark">П</span>
              <span>Паспорт</span>
            </div>
            <span className="pdf-cover__kicker">Цифровой паспорт программного продукта</span>
          </div>

          <h1>{product.name}</h1>
          <p className="pdf-cover__tagline">{product.tagline}</p>

          <div className="pdf-cover__info">
            <div>
              <span>Версия</span>
              <strong>
                {product.version}
                {product.build ? `, сборка ${product.build}` : ""}
              </strong>
            </div>
            <div>
              <span>Правообладатель</span>
              <strong>{product.owner}</strong>
            </div>
            <div>
              <span>Лицензия</span>
              <strong>{product.license}</strong>
            </div>
            <div>
              <span>Репозиторий</span>
              <strong>{product.repositoryUrl || "не указан"}</strong>
            </div>
          </div>

          <div className="pdf-cover__score">
            <span className="pdf-cover__score-value">
              {overview.completeness}
              <small>%</small>
            </span>
            <div>
              <strong>{product.statusLabel}</strong>
              <span>
                {overview.sectionsFilled} из {overview.sectionsTotal} разделов заполнено,{" "}
                {overview.fieldsFilled} из {overview.fieldsTotal} полей
              </span>
            </div>
          </div>
        </header>

        {ai.preview ? (
          <section className="pdf-card pdf-summary">
            <span className="pdf-label">Ключевой вывод</span>
            <p>{ai.preview}</p>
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
              <span className="pdf-label">Полный текст</span>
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
            className={`pdf-card pdf-section${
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
