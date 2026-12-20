import { ArrowUpRight, Clock3, Sparkles } from "lucide-react";

import { formatDateTime } from "@/lib/format";
import type { Passport } from "@/lib/types";

interface AiSummaryPanelProps {
  passport: Passport;
  disabled?: boolean;
  onOpen: () => void;
}

export function AiSummaryPanel({ passport, disabled = false, onOpen }: AiSummaryPanelProps) {
  const { ai } = passport;
  const preview =
    ai.preview ||
    "Полный текст заключения формируется по данным паспорта. Откройте его, чтобы прочитать выводы и рекомендации.";

  return (
    <section aria-labelledby="conclusion-title" className="conclusion-panel" id="conclusion">
      <div aria-hidden="true" className="conclusion-panel__decor" />

      <div className="conclusion-panel__main">
        <span className="conclusion-panel__kicker">
          <Sparkles aria-hidden="true" size={15} />
          Аналитическое заключение
        </span>
        <h2 id="conclusion-title">Вывод по паспорту</h2>
        <p className="conclusion-panel__lead">{preview}</p>

        <div className="conclusion-panel__actions">
          <button
            className="button button--light"
            disabled={disabled}
            onClick={onOpen}
            title={disabled ? "Дождитесь загрузки паспорта" : undefined}
            type="button"
          >
            <span>Открыть полный текст</span>
            <ArrowUpRight aria-hidden="true" size={18} />
          </button>
          {ai.generatedAt ? (
            <span className="conclusion-panel__meta">
              <Clock3 aria-hidden="true" size={14} />
              Сформировано {formatDateTime(ai.generatedAt)}
            </span>
          ) : (
            <span className="conclusion-panel__meta">Полный текст загружается отдельно</span>
          )}
        </div>
      </div>

      {ai.highlights.length > 0 ? (
        <aside aria-label="Ключевые наблюдения" className="conclusion-panel__aside">
          <span className="conclusion-panel__aside-title">На что обратить внимание</span>
          <ul>
            {ai.highlights.map((highlight, index) => (
              <li key={`${index}-${highlight}`}>
                <span aria-hidden="true" className="conclusion-panel__bullet" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </section>
  );
}
