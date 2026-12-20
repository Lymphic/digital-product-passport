import type { Passport } from "@/lib/types";

interface PassportCoverProps {
  passport: Passport;
}

export function PassportCover({ passport }: PassportCoverProps) {
  const { overview, product, sections } = passport;

  return (
    <aside aria-labelledby="cover-title" className="passport-cover">
      <div className="passport-cover__top">
        <div className="passport-cover__identity">
          <span className="passport-cover__kind">Паспорт</span>
          {product.version && product.version !== "не указана" ? (
            <span className="passport-cover__version">{product.version}</span>
          ) : null}
        </div>
        <span className={`stamp stamp--${product.status}`}>{product.statusLabel}</span>
      </div>

      <div className="passport-cover__summary">
        <h2 id="cover-title">Готовность к передаче</h2>
        <div
          aria-label={`Заполненность паспорта ${overview.completeness} процентов`}
          className="passport-cover__figure"
        >
          <span aria-hidden="true">{overview.completeness}</span>
          <span aria-hidden="true" className="passport-cover__unit">
            %
          </span>
        </div>
        <div
          aria-label="Заполненность паспорта"
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={overview.completeness}
          className="passport-cover__meter"
          role="progressbar"
        >
          <span style={{ width: `${overview.completeness}%` }} />
        </div>
      </div>

      <nav aria-label="Содержание паспорта" className="passport-cover__toc">
        <p className="passport-cover__toc-title">Содержание</p>
        {sections.map((section) => (
          <a
            className="toc-row"
            href={`#section-${section.id}`}
            key={section.id}
            title={section.title}
          >
            <span className="toc-row__number">{section.number}</span>
            <span className="toc-row__title">{section.title}</span>
            <span className="toc-row__percent">{section.completeness}%</span>
          </a>
        ))}
      </nav>

      <dl className="passport-cover__stats">
        <div>
          <dt>Полей</dt>
          <dd>
            {overview.fieldsFilled} / {overview.fieldsTotal}
          </dd>
        </div>
        <div>
          <dt>На проверке</dt>
          <dd className={overview.fieldsNeedsReview > 0 ? "is-review" : undefined}>
            {overview.fieldsNeedsReview}
          </dd>
        </div>
        <div>
          <dt>Источников</dt>
          <dd>{overview.sourcesCount}</dd>
        </div>
      </dl>
    </aside>
  );
}
