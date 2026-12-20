import { ExternalLink } from "lucide-react";

import { GitHubIcon } from "@/components/GitHubIcon";
import { PassportCover } from "@/components/PassportCover";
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
  const { product } = passport;
  const repositoryHref = safeHttpUrl(product.repositoryUrl);
  const repositoryLabel = product.repositoryUrl ? getRepositoryLabel(product.repositoryUrl) : "";
  const repositoryMeta = [product.branch, product.commit].filter(Boolean).join(" · ");
  const facts = [
    product.version && product.version !== "не указана"
      ? {
          label: "Версия",
          value: `${product.version}${product.build ? `, сборка ${product.build}` : ""}`,
        }
      : null,
    { label: "Правообладатель", value: product.owner },
    { label: "Лицензия", value: product.license },
    product.environment ? { label: "Среда", value: product.environment } : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null);

  return (
    <section aria-labelledby="passport-title" className="hero">
      <div className="hero__grid">
        <div className="hero__copy">
          <p className="hero__kicker">Цифровой паспорт ПО</p>
          <h1 id="passport-title">{product.name}</h1>

          <p className="hero__lead">{product.tagline}</p>

          <dl aria-label="Основные сведения о продукте" className="hero__facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="hero__source">
            <div className="hero__repo">
              {repositoryHref && repositoryLabel ? (
                <a
                  className="hero__repo-link"
                  href={repositoryHref}
                  rel="noreferrer noopener"
                  target="_blank"
                >
                  <GitHubIcon size={18} />
                  <span>{repositoryLabel}</span>
                  <ExternalLink aria-hidden="true" size={18} strokeWidth={1.5} />
                </a>
              ) : (
                <span className="hero__repo-empty">Репозиторий не указан</span>
              )}
              {repositoryMeta ? <span className="hero__repo-meta">{repositoryMeta}</span> : null}
            </div>
            <p className="hero__updated">Обновлён {formatDateTime(product.updatedAt)}</p>
          </div>
        </div>

        <PassportCover passport={passport} />
      </div>
    </section>
  );
}
