import {
  Building2,
  Clock3,
  ExternalLink,
  Server,
  ShieldCheck,
} from "lucide-react";

import { CompletenessRing } from "@/components/CompletenessRing";
import { GitHubIcon } from "@/components/GitHubIcon";
import { formatDateTime, safeHttpUrl } from "@/lib/format";
import type { Passport } from "@/lib/types";

interface PassportHeroProps {
  passport: Passport;
}

function getRepositoryLabel(repositoryUrl: string): string {
  const withoutProtocol = repositoryUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, "");

  return withoutProtocol.replace(/\/+$/, "") || repositoryUrl;
}

export function PassportHero({ passport }: PassportHeroProps) {
  const { product, overview } = passport;
  const repositoryHref = safeHttpUrl(product.repositoryUrl);
  const repositoryLabel = product.repositoryUrl ? getRepositoryLabel(product.repositoryUrl) : "";
  const hasBranchOrCommit = Boolean(product.branch || product.commit);

  return (
    <section aria-labelledby="passport-title" className="hero">
      <div className="hero__grid">
        <div className="hero__main">
          <span className="eyebrow">
            <span aria-hidden="true" className="eyebrow__line" />
            Цифровой паспорт программного продукта
          </span>

          <div className="hero__title-row">
            <h1 id="passport-title">{product.name}</h1>
            {product.version && product.version !== "не указана" ? (
              <span className="hero__version">
                <span>версия</span>
                {product.version}
              </span>
            ) : null}
          </div>

          <p className="hero__lead">{product.tagline}</p>

          <ul aria-label="Основные сведения о продукте" className="hero__meta">
            <li>
              <Building2 aria-hidden="true" size={16} />
              <span>{product.owner}</span>
            </li>
            <li>
              <ShieldCheck aria-hidden="true" size={16} />
              <span>{product.license}</span>
            </li>
            {product.environment ? (
              <li>
                <Server aria-hidden="true" size={16} />
                <span>{product.environment}</span>
              </li>
            ) : null}
          </ul>

          <div className="hero__repo">
            {repositoryHref && repositoryLabel ? (
              <a
                className="hero__repo-link"
                href={repositoryHref}
                rel="noreferrer noopener"
                target="_blank"
              >
                <GitHubIcon size={17} />
                <span>{repositoryLabel}</span>
                <ExternalLink aria-hidden="true" size={13} />
              </a>
            ) : (
              <span className="hero__repo-empty">Репозиторий не указан</span>
            )}
            {hasBranchOrCommit ? (
              <>
                <span aria-hidden="true" className="hero__repo-divider" />
                {product.branch ? <span className="hero__branch">{product.branch}</span> : null}
                {product.commit ? <code className="hero__commit">{product.commit}</code> : null}
              </>
            ) : null}
          </div>

          <p className="hero__updated">
            <Clock3 aria-hidden="true" size={14} />
            <span>Обновлён {formatDateTime(product.updatedAt)}</span>
          </p>
        </div>

        <aside aria-labelledby="readiness-title" className="readiness-card">
          <div className="readiness-card__top">
            <h2 className="readiness-card__title" id="readiness-title">
              Готовность к передаче
            </h2>
            <span className={`status-pill status-pill--${product.status}`}>
              <span aria-hidden="true" className="status-pill__dot" />
              {product.statusLabel}
            </span>
          </div>

          <div className="readiness-card__seal-wrap">
            <div className="readiness-card__seal">
              <CompletenessRing size={164} strokeWidth={9} value={overview.completeness} />
            </div>
            <div className="readiness-card__caption">
              <strong>
                {overview.sectionsFilled} из {overview.sectionsTotal}
              </strong>
              <span>
                {overview.sectionsFilled === overview.sectionsTotal
                  ? "разделов заполнены"
                  : "разделов содержат данные"}
              </span>
            </div>
          </div>

          <dl className="readiness-card__stats">
            <div>
              <dt>Заполнено полей</dt>
              <dd>
                {overview.fieldsFilled} / {overview.fieldsTotal}
              </dd>
            </div>
            <div>
              <dt>На проверке</dt>
              <dd className={overview.fieldsNeedsReview > 0 ? "is-attention" : undefined}>
                {overview.fieldsNeedsReview}
              </dd>
            </div>
            <div>
              <dt>Источников</dt>
              <dd>{overview.sourcesCount}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
